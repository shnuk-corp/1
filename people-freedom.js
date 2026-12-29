/* ============================================================================
   PeopleFreedom 2.0 — локальная нейро-символьная модель защиты личных данных.
   ----------------------------------------------------------------------------
   Полностью автономна: никаких сетевых вызовов, никаких внешних зависимостей.
   Архитектура:
     1. Нормализация (Unicode, zero-width, омоглифы, leet, обфускация слов).
     2. Каталог детекторов: почта, цифровые ключи 6–10, пароли, парольные фразы,
        ~70 форматов ключей сайтов/аккаунтов, JWT/Firebase, приватные ключи,
        строки подключения, секреты в коде/JSON/env/URL, карты, IBAN, телефоны,
        криптоадреса и сид-фразы, документы, адреса, даты рождения.
     3. Логистический классификатор (28 признаков) решает спорные случаи.
     4. Политика блокировки: жёсткие детекторы блокируют всегда, мягкие —
        только при высоком риске по модели.
     5. Объяснение, маскирование, редактирование, самопроверка.
   ========================================================================== */
window.PeopleFreedom = (() => {
  'use strict';

  const VERSION = '2.0';
  const MAX_CHARS = 24000;
  const MAX_FINDINGS = 24;
  const THRESHOLD = 0.58;
  const HARD = 'hard';
  const SOFT = 'soft';

  /* ---------------------------------------------------------------- утилиты */

  const ZERO_WIDTH = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u00AD\u180E]/g;
  const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

  const HOMOGLYPHS = {
    'а':'a','е':'e','о':'o','р':'p','с':'c','у':'y','х':'x','і':'i','ї':'i','ј':'j',
    'ѕ':'s','ԁ':'d','ԛ':'q','ԝ':'w','һ':'h','ӏ':'l','ԝ':'w','м':'m','н':'h','т':'t',
    'к':'k','в':'b','г':'r','п':'n','и':'u','ы':'bl','я':'r','ь':'b','ъ':'b',
    'Α':'a','Β':'b','Ε':'e','Ζ':'z','Η':'h','Ι':'i','Κ':'k','Μ':'m','Ν':'n','Ο':'o',
    'Ρ':'p','Τ':'t','Υ':'y','Χ':'x','α':'a','ε':'e','ι':'i','κ':'k','ν':'v','ο':'o',
    'ρ':'p','σ':'o','τ':'t','υ':'u','χ':'x','ᴏ':'o','ᴜ':'u','ᴄ':'c','ᴍ':'m','ɴ':'n',
    '０':'0','１':'1','２':'2','３':'3','４':'4','５':'5','６':'6','７':'7','８':'8','９':'9',
    '＠':'@','．':'.','－':'-','＿':'_','＋':'+','／':'/','＝':'='
  };

  const LEET = { '0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','8':'b','9':'g','@':'a','$':'s','!':'i','|':'l','+':'t','(':'c','<':'c','{':'c','€':'e','£':'l' };

  const AT_WORDS = /\s*(?:[\(\[\{<]\s*)?(?:at|эт|собака|собачка|ат|на|arroba)(?:\s*[\)\]\}>])?\s*/gi;
  const DOT_WORDS = /\s*(?:[\(\[\{<]\s*)?(?:dot|точка|пункт|период)(?:\s*[\)\]\}>])?\s*/gi;

  const SECRET_KEYS = '(?:password|passwd|pwd|pass|пароль|пароли|пасс|secret|секрет|token|токен|api[_\\-\\s]?key|apikey|ключ|access[_\\-\\s]?token|refresh[_\\-\\s]?token|auth|authorization|credential|private[_\\-\\s]?key|приватный ключ|client[_\\-\\s]?secret|pin|пин|otp|код|code|2fa|totp|seed|сид|mnemonic|мнемоник|session|cookie|bearer)';
  const SECRET_WORDS_RE = /(парол|пасс|password|passwd|pwd|secret|секрет|токен|token|api[\s_-]?key|apikey|ключ|пин|pin\b|otp|2fa|totp|код|credential|учётк|учетк|аккаунт|account|логин|login|firebase|access[\s_-]?token|refresh|bearer|приватн|private|seed|сид|мнемоник|wallet|кошел)/gi;
  const VOWELS = /[aeiouyаеёиоуыэюя]/i;
  const NATURAL_TOKEN = /^[a-zа-яё]{2,}$/i;

  function nfkc(s) { try { return s.normalize('NFKC'); } catch (e) { return s; } }
  function stripMarks(s) { return String(s || '').replace(ZERO_WIDTH, '').replace(CONTROL, ''); }

  function fold(s) {
    let out = '';
    for (const ch of s.toLowerCase()) out += (HOMOGLYPHS[ch] || LEET[ch] || ch);
    return out;
  }

  function deobfuscate(s) {
    let t = s.toLowerCase();
    t = t.replace(AT_WORDS, '@').replace(DOT_WORDS, '.');
    t = t.replace(/\s*@\s*/g, '@');
    t = t.replace(/\s*\.\s*(?=[a-zа-яё]{2,}\b)/gi, '.');
    t = t.replace(/\s*-\s*(?=[a-z0-9]{2,}\.)/gi, '-');
    return t;
  }

  function despace(s) {
    return s.replace(/(?:[a-z0-9]\s){5,}[a-z0-9]/gi, m => m.replace(/\s+/g, ''));
  }

  function entropy(s) {
    if (!s) return 0;
    const map = new Map();
    for (const ch of s) map.set(ch, (map.get(ch) || 0) + 1);
    let h = 0;
    for (const n of map.values()) { const p = n / s.length; h -= p * Math.log2(p); }
    return h;
  }

  function classCount(s) {
    return [/[a-zа-яё]/.test(s), /[A-ZА-ЯЁ]/.test(s), /\d/.test(s), /[^\w\sа-яё]/i.test(s)].filter(Boolean).length;
  }

  function mask(s) {
    const v = String(s || '');
    if (v.length <= 3) return v[0] + '•'.repeat(Math.max(1, v.length - 1));
    if (v.length <= 6) return v.slice(0, 1) + '•'.repeat(v.length - 2) + v.slice(-1);
    return v.slice(0, 2) + '•'.repeat(Math.min(6, Math.max(3, v.length - 4))) + v.slice(-2);
  }

  function maskMail(s) {
    const i = String(s).lastIndexOf('@');
    if (i < 1) return mask(s);
    const name = s.slice(0, i), dom = s.slice(i + 1);
    return name[0] + '•'.repeat(Math.max(3, Math.min(6, name.length - 1))) + '@' + dom;
  }

  function luhn(digits) {
    let sum = 0, alt = false;
    for (let i = digits.length - 1; i >= 0; i--) {
      let n = digits.charCodeAt(i) - 48;
      if (n < 0 || n > 9) return false;
      if (alt) { n *= 2; if (n > 9) n -= 9; }
      sum += n; alt = !alt;
    }
    return sum % 10 === 0;
  }

  function ibanValid(s) {
    const v = s.replace(/[\s-]/g, '').toUpperCase();
    if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(v)) return false;
    const re = v.slice(4) + v.slice(0, 4);
    let rem = 0;
    for (const ch of re) {
      const code = ch.charCodeAt(0);
      const part = code >= 65 && code <= 90 ? String(code - 55) : ch;
      for (const d of part) rem = (rem * 10 + (+d)) % 97;
    }
    return rem === 1;
  }

  function innValid(d) {
    const w10 = [2,4,10,3,5,9,4,6,8], w11 = [7,2,4,10,3,5,9,4,6,8], w12 = [3,7,2,4,10,3,5,9,4,6,8];
    const calc = (arr, str) => arr.reduce((s, k, i) => s + k * (+str[i]), 0) % 11 % 10;
    if (d.length === 10) return calc(w10, d) === +d[9];
    if (d.length === 12) return calc(w11, d) === +d[10] && calc(w12, d) === +d[11];
    return false;
  }

  function snilsValid(d) {
    if (d.length !== 11) return false;
    const base = d.slice(0, 9);
    let sum = 0;
    for (let i = 0; i < 9; i++) sum += (+base[i]) * (9 - i);
    let ctrl = sum % 101;
    if (ctrl === 100 || ctrl === 101) ctrl = 0;
    return ctrl === +d.slice(9);
  }

  const BIP39_HINT = /\b(?:abandon|ability|able|about|above|absent|absorb|abstract|absurd|abuse|access|accident|account|accuse|achieve|acid|acoustic|acquire|across|act|action|actor|actress|actual|adapt|add|addict|address|adjust|admit|adult|advance|advice|aerobic|affair|afford|afraid|again|age|agent|agree|ahead|aim|air|airport|aisle|alarm|album|alcohol|alert|alien|all|alley|allow|almost|alone|alpha|already|also|alter|always|amateur|amazing|among|amount|amused|analyst|anchor|ancient|anger|angle|angry|animal|ankle|announce|annual|another|answer|antenna|antique|anxiety|any|apart|apology|appear|apple|approve|april|arch|arctic|area|arena|argue|arm|armed|armor|army|around|arrange|arrest|arrive|arrow|art|artefact|artist|artwork|ask|aspect|assault|asset|assist|assume|asthma|athlete|atom|attack|attend|attitude|attract|auction|audit|august|aunt|author|auto|autumn|average|avocado|avoid|awake|aware|away|awesome|awful|awkward|axis)\b/gi;

  /* ------------------------------------------------------- каталог провайдеров */

  const PROVIDERS = [
    ['google_api',      'ключ Google / Firebase API',        /\bAIza[0-9A-Za-z_\-]{35}\b/g, HARD],
    ['google_oauth',    'OAuth-токен Google',                /\bya29\.[0-9A-Za-z_\-]{20,}\b/g, HARD],
    ['yandex_oauth',    'OAuth-токен Яндекса',               /\by0_[A-Za-z0-9_\-]{20,}\b/g, HARD],
    ['yandex_api',      'API-ключ Яндекса',                  /\bAQVN[A-Za-z0-9_\-]{30,}\b/g, HARD],
    ['aws_access',      'идентификатор ключа AWS',           /\b(?:AKIA|ASIA|AIDA|AROA|AGPA|ANPA|ANVA|APKA)[0-9A-Z]{16}\b/g, HARD],
    ['aws_session',     'сессионный ключ AWS',               /\b(?:FwoGZXIvYXdz|IQoJb3JpZ2luX2Vj)[A-Za-z0-9+/=]{40,}\b/g, HARD],
    ['azure_storage',   'ключ хранилища Azure',              /AccountKey=[A-Za-z0-9+/=]{60,}/gi, HARD],
    ['azure_conn',      'строка подключения Azure',          /(?:DefaultEndpointsProtocol|SharedAccessSignature)=[^\s;]{8,}/gi, HARD],
    ['stripe_secret',   'секретный ключ Stripe',             /\b(?:sk|rk)_(?:live|test)_[0-9A-Za-z]{16,}\b/g, HARD],
    ['stripe_pub',      'публикуемый ключ Stripe',           /\bpk_(?:live|test)_[0-9A-Za-z]{16,}\b/g, SOFT],
    ['openai',          'ключ OpenAI',                       /\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_\-]{20,}\b/g, HARD],
    ['anthropic',       'ключ Anthropic',                    /\bsk-ant-[A-Za-z0-9_\-]{20,}\b/g, HARD],
    ['github',          'токен GitHub',                      /\bgh[pousr]_[A-Za-z0-9]{30,}\b/g, HARD],
    ['github_pat',      'fine-grained токен GitHub',         /\bgithub_pat_[A-Za-z0-9_]{30,}\b/g, HARD],
    ['gitlab',          'токен GitLab',                      /\bgl(?:pat|ptt|cbt|soat)-[A-Za-z0-9_\-]{20,}\b/g, HARD],
    ['bitbucket',       'ключ Bitbucket',                    /\bBBDC-[A-Za-z0-9_\-]{20,}\b/g, HARD],
    ['slack',           'токен Slack',                       /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g, HARD],
    ['slack_hook',      'webhook Slack',                     /https:\/\/hooks\.slack\.com\/services\/T[A-Z0-9]{6,}\/B[A-Z0-9]{6,}\/[A-Za-z0-9]{16,}/g, HARD],
    ['discord',         'токен Discord',                     /\b[MNO][A-Za-z\d]{23,}\.[\w-]{6}\.[\w-]{25,}\b/g, HARD],
    ['discord_hook',    'webhook Discord',                   /https:\/\/(?:canary\.|ptb\.)?discord(?:app)?\.com\/api\/webhooks\/\d{15,}\/[A-Za-z0-9_\-]{40,}/g, HARD],
    ['telegram',        'токен Telegram-бота',               /\b\d{8,10}:[A-Za-z0-9_\-]{35}\b/g, HARD],
    ['twilio',          'ключ Twilio',                       /\b(?:AC|SK)[0-9a-fA-F]{32}\b/g, HARD],
    ['sendgrid',        'ключ SendGrid',                     /\bSG\.[A-Za-z0-9_\-]{20,}\.[A-Za-z0-9_\-]{20,}\b/g, HARD],
    ['mailgun',         'ключ Mailgun',                      /\bkey-[0-9a-zA-Z]{32}\b/g, HARD],
    ['mailchimp',       'ключ Mailchimp',                    /\b[0-9a-f]{32}-us\d{1,2}\b/g, HARD],
    ['npm',             'токен npm',                         /\bnpm_[A-Za-z0-9]{30,}\b/g, HARD],
    ['pypi',            'токен PyPI',                        /\bpypi-AgEIcHlwaS5vcmc[A-Za-z0-9_\-]{20,}\b/g, HARD],
    ['huggingface',     'токен Hugging Face',                /\bhf_[A-Za-z0-9]{30,}\b/g, HARD],
    ['docker',          'токен Docker Hub',                  /\bdckr_pat_[A-Za-z0-9_\-]{20,}\b/g, HARD],
    ['shopify',         'токен Shopify',                     /\bshp(?:at|ca|pa|ss)_[a-f0-9]{32}\b/g, HARD],
    ['square',          'ключ Square',                       /\bsq0(?:atp|csp|idp)-[A-Za-z0-9_\-]{22,}\b/g, HARD],
    ['paypal',          'ключ PayPal',                       /\baccess_token\$(?:production|sandbox)\$[A-Za-z0-9$.\-]{20,}\b/g, HARD],
    ['braintree',       'ключ Braintree',                    /\baccess_token\$(?:production|sandbox)\$[a-z0-9]{16}\$[a-f0-9]{32}\b/g, HARD],
    ['newrelic',        'ключ New Relic',                    /\bNRAK-[A-Z0-9]{27}\b/g, HARD],
    ['sentry',          'DSN Sentry с ключом',               /https:\/\/[a-f0-9]{32}@[a-z0-9.]+\.ingest\.sentry\.io\/\d+/g, HARD],
    ['supabase',        'ключ Supabase',                     /\bsbp_[a-f0-9]{40}\b/g, HARD],
    ['vercel',          'токен Vercel',                      /\bvercel_[A-Za-z0-9]{24,}\b/gi, HARD],
    ['netlify',         'токен Netlify',                     /\bnfp_[A-Za-z0-9]{24,}\b/gi, HARD],
    ['linear',          'ключ Linear',                       /\blin_api_[A-Za-z0-9]{30,}\b/g, HARD],
    ['notion',          'секрет Notion',                     /\bsecret_[A-Za-z0-9]{40,}\b/g, HARD],
    ['figma',           'токен Figma',                       /\bfigd_[A-Za-z0-9_\-]{30,}\b/g, HARD],
    ['airtable',        'ключ Airtable',                     /\bpat[A-Za-z0-9]{14}\.[A-Za-z0-9]{40,}\b/g, HARD],
    ['asana',           'токен Asana',                       /\b\d\/\d{16}:[A-Za-z0-9]{32}\b/g, HARD],
    ['vk',              'токен ВКонтакте',                   /\bvk1\.[A-Za-z0-9_\-]{20,}\.[A-Za-z0-9_\-]{20,}\b/g, HARD],
    ['facebook',        'токен Facebook',                    /\bEA[A-Za-z0-9]{40,}\b/g, HARD],
    ['twitter_bearer',  'bearer-токен X/Twitter',            /\bAAAAAAAAAAAAAAAAAAAAAA[A-Za-z0-9%]{20,}\b/g, HARD],
    ['cloudflare',      'ключ Cloudflare',                   /\b(?:v1\.0-)?[a-f0-9]{37,40}\b/g, SOFT],
    ['firebase_url',    'приватный URL базы Firebase',       /https:\/\/[a-z0-9\-]+\.firebaseio\.com\/[^\s"']*/gi, SOFT],
    ['firebase_admin',  'сервисный аккаунт Firebase',        /"type"\s*:\s*"service_account"/gi, HARD],
    ['gcp_sa',          'приватный ключ сервис-аккаунта',    /"private_key"\s*:\s*"-----BEGIN/gi, HARD],
    ['heroku',          'ключ Heroku',                       /\bheroku[_-]?api[_-]?key\s*[:=]\s*[A-Za-z0-9\-]{20,}/gi, HARD],
    ['datadog',         'ключ Datadog',                      /\bdatadog[_-]?(?:api|app)[_-]?key\s*[:=]\s*[a-f0-9]{20,}/gi, HARD],
    ['algolia',         'admin-ключ Algolia',                /\balgolia[_-]?admin[_-]?key\s*[:=]\s*[a-f0-9]{20,}/gi, HARD],
    ['contentful',      'токен Contentful',                  /\bCFPAT-[A-Za-z0-9_\-]{30,}\b/g, HARD],
    ['mapbox',          'секретный токен Mapbox',            /\bsk\.eyJ[A-Za-z0-9_\-]{20,}\.[A-Za-z0-9_\-]{20,}\b/g, HARD],
    ['twilio_sid',      'секрет Twilio',                     /\btwilio[_-]?auth[_-]?token\s*[:=]\s*[a-f0-9]{20,}/gi, HARD],
    ['plaid',           'секрет Plaid',                      /\bplaid[_-]?secret\s*[:=]\s*[a-z0-9]{20,}/gi, HARD],
    ['coinbase',        'ключ Coinbase',                     /\borganizations\/[a-f0-9\-]{36}\/apiKeys\/[a-f0-9\-]{36}\b/g, HARD],
    ['eth_private',     'приватный ключ Ethereum',           /\b0x[a-fA-F0-9]{64}\b/g, HARD],
    ['btc_wif',         'приватный ключ Bitcoin (WIF)',      /\b[5KL][1-9A-HJ-NP-Za-km-z]{50,51}\b/g, HARD],
    ['xprv',            'расширенный приватный ключ',        /\b(?:xprv|yprv|zprv|tprv)[1-9A-HJ-NP-Za-km-z]{100,112}\b/g, HARD],
    ['ssh_private',     'приватный SSH/PGP ключ',            /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP |ENCRYPTED )?PRIVATE KEY(?: BLOCK)?-----/g, HARD],
    ['jwt',             'JWT / Firebase ID token',           /\beyJ[A-Za-z0-9_\-]{8,}\.[A-Za-z0-9_\-]{8,}\.[A-Za-z0-9_\-]{8,}\b/g, HARD],
    ['jwt_short',       'подписанный токен',                 /\beyJ[A-Za-z0-9_\-]{8,}\.[A-Za-z0-9_\-]{8,}\b/g, HARD],
    ['bearer',          'заголовок авторизации',             /\b(?:Bearer|Basic)\s+[A-Za-z0-9._\-+/=]{16,}/gi, HARD],
    ['basic_auth',      'пароль в Basic-авторизации',        /\bBasic\s+[A-Za-z0-9+/]{12,}={0,2}/g, HARD],
    ['db_uri',          'строка подключения к БД',           /\b(?:postgres(?:ql)?|mysql|mariadb|mongodb(?:\+srv)?|redis|rediss|amqp|amqps|mssql|clickhouse):\/\/[^\s:@/]{1,64}:[^\s@/]{1,128}@[^\s"']{3,}/gi, HARD],
    ['url_creds',       'логин и пароль в ссылке',           /\b[a-z][a-z0-9+.\-]{1,15}:\/\/[^\s/:@]{2,64}:[^\s@/]{3,128}@[^\s"']{3,}/gi, HARD],
    ['query_secret',    'секрет в параметре ссылки',         /[?&](?:api[_-]?key|access[_-]?token|id[_-]?token|auth|token|secret|password|passwd|sig|signature|code)=[A-Za-z0-9._%\-]{10,}/gi, HARD],
    ['cookie',          'сессионная cookie',                 /\b(?:session|sessid|sid|phpsessid|jsessionid|connect\.sid|auth_token|access_token|refresh_token)=[A-Za-z0-9._%\-]{16,}/gi, HARD],
    ['set_cookie',      'заголовок Set-Cookie с токеном',    /set-cookie\s*:\s*[^\n]{16,}/gi, HARD],
    ['otp_label',       'код подтверждения',                 /(?:код|code|otp|totp|2fa|пин|pin)\s*(?:из|from|подтверждения|verification)?\s*[:=\-—]?\s*(\d{4,10})\b/gi, HARD],
    ['pwd_label',       'пароль в явном виде',               /(?:пароль|пароли|пасс|password|passwd|pwd|pass)\s*(?:от\s+[^\s:]{2,24}\s*)?[:=\-—>]{0,3}\s*([^\s,;«»"'`]{4,64})/gi, HARD],
    ['secret_assign',   'секрет в переменной',               new RegExp(SECRET_KEYS + '\\s*["\']?\\s*[:=]\\s*["\']?([^\\s"\',;]{6,128})', 'gi'), HARD],
    ['json_secret',     'секрет в JSON',                     new RegExp('["\']' + SECRET_KEYS + '["\']\\s*:\\s*["\']([^"\']{6,256})["\']', 'gi'), HARD],
    ['env_secret',      'секрет в .env',                     new RegExp('^\\s*(?:export\\s+)?[A-Z0-9_]*' + '(?:PASSWORD|SECRET|TOKEN|KEY|PWD|PASS|CREDENTIAL)[A-Z0-9_]*\\s*=\\s*([^\\s#]{6,256})', 'gim'), HARD],
    ['phone',           'номер телефона',                    /(?:\+\d{1,3}[\s\-()]?|8[\s\-()]?)\(?\d{3}\)?[\s\-]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}(?!\d)/g, SOFT],
    ['iban',            'банковский счёт IBAN',              /\b[A-Z]{2}\d{2}(?:[\s-]?[A-Z0-9]{4}){2,7}(?:[\s-]?[A-Z0-9]{1,3})?\b/g, SOFT],
    ['btc_addr',        'адрес Bitcoin-кошелька',            /\b(?:bc1[a-z0-9]{25,62}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})\b/g, SOFT],
    ['eth_addr',        'адрес Ethereum-кошелька',           /\b0x[a-fA-F0-9]{40}\b/g, SOFT],
    ['trx_addr',        'адрес TRON-кошелька',               /\bT[1-9A-HJ-NP-Za-km-z]{33}\b/g, SOFT],
    ['docs_ru',         'личный документ',                   /(?:снилс|инн|паспорт|passport|загранпаспорт|водительск\w*|полис|омс)\s*(?:№|N|номер)?\s*[:=\-—]?\s*([\d\s\-]{6,20})/gi, SOFT],
    ['addr_label',      'домашний адрес',                    /(?:адрес|address|проживаю|живу по|квартира|кв\.)\s*[:=\-—]?\s*([^\n,;]{8,90})/gi, SOFT],
    ['dob_label',       'дата рождения',                     /(?:дата рождения|д\.р\.|день рождения|birthday|dob|родился)\s*[:=\-—]?\s*(\d{1,2}[./\-]\d{1,2}[./\-]\d{2,4})/gi, SOFT],
    ['ip_creds',        'доступ к серверу',                  /\b(?:\d{1,3}\.){3}\d{1,3}\s*[:|]\s*[^\s:|]{3,}:[^\s|]{3,}/g, HARD],
    ['uuid',            'уникальный идентификатор',          /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, SOFT]
  ];

  /* ------------------------------------------------------------- детекторы */

  function push(out, seen, f) {
    if (!f || !f.raw) return;
    const key = f.id + '|' + f.raw;
    if (seen.has(key)) return;
    seen.add(key);
    out.push(f);
  }

  function detectEmail(text, variants, out, seen) {
    const sources = [variants.clean, variants.deobf, variants.despaced, variants.fold];
    const re = /[a-z0-9._%+\-]{2,64}@[a-z0-9.\-]{2,}\.[a-z]{2,24}/gi;
    for (const src of sources) {
      let m;
      const r = new RegExp(re.source, 'gi');
      while ((m = r.exec(src))) {
        const v = m[0];
        const dom = v.slice(v.lastIndexOf('@') + 1).toLowerCase();
        const brand = /yandex|яндекс/.test(dom) ? 'Яндекс'
          : /gmail|googlemail/.test(dom) ? 'Google'
          : /outlook|hotmail|live|microsoft/.test(dom) ? 'Microsoft'
          : /mail\.ru|bk\.ru|inbox\.ru|list\.ru/.test(dom) ? 'Mail.ru'
          : /icloud|me\.com|apple/.test(dom) ? 'Apple'
          : /proton|pm\.me/.test(dom) ? 'Proton'
          : /yahoo/.test(dom) ? 'Yahoo'
          : /rambler/.test(dom) ? 'Rambler'
          : 'почтовый сервис';
        push(out, seen, { id: 'email', label: 'электронная почта', severity: HARD, raw: v, sample: maskMail(v), note: brand, conf: 0.99 });
      }
    }
  }

  function detectDigitKeys(text, out, seen) {
    const grouped = /(?:^|[^\d])((?:\d[\s\u00A0\-–—]?){5,13}\d)(?!\d)/g;
    let m;
    while ((m = grouped.exec(text))) {
      const raw = m[1];
      const digits = raw.replace(/\D/g, '');
      if (digits.length < 6 || digits.length > 10) continue;
      if (/^(?:19|20)\d{2}/.test(digits) && digits.length === 8 && /[-./]/.test(raw)) continue;
      push(out, seen, {
        id: 'digit_key', label: digits.length + '-значный цифровой ключ', severity: HARD,
        raw, sample: mask(digits), note: 'PIN, OTP, коды восстановления и короткие ключи', conf: 0.95
      });
    }
    const plain = /(?:^|[^\d])(\d{6,10})(?!\d)/g;
    while ((m = plain.exec(text))) {
      const d = m[1];
      if (out.some(f => f.id === 'digit_key' && f.raw.replace(/\D/g, '') === d)) continue;
      push(out, seen, {
        id: 'digit_key', label: d.length + '-значный цифровой ключ', severity: HARD,
        raw: d, sample: mask(d), note: 'PIN, OTP, коды восстановления и короткие ключи', conf: 0.93
      });
    }
    const words = /(?:ключ|код|пин|pin|otp|пароль)\s*(?:[:=\-—]\s*)?((?:\d[\s-]?){5,13}\d)/gi;
    while ((m = words.exec(text))) {
      const d = m[1].replace(/\D/g, '');
      if (d.length < 6 || d.length > 10) continue;
      push(out, seen, { id: 'digit_key', label: d.length + '-значный цифровой ключ', severity: HARD, raw: m[1], sample: mask(d), note: 'явно назван ключом или кодом', conf: 0.98 });
    }
  }

  function detectCards(text, out, seen) {
    const re = /(?:^|[^\d])((?:\d[ \-]?){12,18}\d)(?!\d)/g;
    let m;
    while ((m = re.exec(text))) {
      const d = m[1].replace(/\D/g, '');
      if (d.length < 13 || d.length > 19) continue;
      if (!luhn(d)) continue;
      const brand = /^4/.test(d) ? 'Visa' : /^5[1-5]/.test(d) ? 'Mastercard' : /^3[47]/.test(d) ? 'Amex' : /^2/.test(d) ? 'МИР/ Maestro' : 'карта';
      push(out, seen, { id: 'card', label: 'номер банковской карты', severity: HARD, raw: m[1], sample: mask(d), note: brand + ', проверка Луна пройдена', conf: 0.97 });
    }
  }

  function detectIban(text, out, seen) {
    const re = /\b[A-Z]{2}\d{2}(?:[\s-]?[A-Z0-9]{4}){2,7}(?:[\s-]?[A-Z0-9]{1,3})?\b/g;
    let m;
    while ((m = re.exec(text))) {
      if (!ibanValid(m[0])) continue;
      push(out, seen, { id: 'iban', label: 'банковский счёт IBAN', severity: HARD, raw: m[0], sample: mask(m[0].replace(/\s/g, '')), note: 'контрольная сумма mod-97 верна', conf: 0.96 });
    }
  }

  function detectDocs(text, out, seen) {
    const re = /(?:снилс|инн|паспорт|passport|загранпаспорт|водительск\w*|полис|омс)\s*(?:№|N|номер)?\s*[:=\-—]?\s*([\d\s\-]{6,24})/gi;
    let m;
    while ((m = re.exec(text))) {
      const d = m[1].replace(/\D/g, '');
      if (d.length < 6) continue;
      let note = 'личный документ';
      if (d.length === 11 && snilsValid(d)) note = 'СНИЛС, контрольная сумма верна';
      if ((d.length === 10 || d.length === 12) && innValid(d)) note = 'ИНН, контрольная сумма верна';
      push(out, seen, { id: 'docs', label: 'личный документ', severity: HARD, raw: m[1].trim(), sample: mask(d), note, conf: 0.9 });
    }
    const snils = /\b\d{3}-\d{3}-\d{3}[\s-]?\d{2}\b/g;
    while ((m = snils.exec(text))) {
      const d = m[0].replace(/\D/g, '');
      if (!snilsValid(d)) continue;
      push(out, seen, { id: 'docs', label: 'СНИЛС', severity: HARD, raw: m[0], sample: mask(d), note: 'формат и контрольная сумма СНИЛС', conf: 0.94 });
    }
  }

  function detectProviders(text, variants, out, seen) {
    for (const [id, label, re, severity] of PROVIDERS) {
      const r = new RegExp(re.source, re.flags);
      let m;
      while ((m = r.exec(text))) {
        const raw = m[1] && m[0].length > m[1].length + 2 ? m[0] : m[0];
        const value = m[1] || m[0];
        if (value.length < 6) continue;
        push(out, seen, {
          id, label, severity,
          raw: raw.slice(0, 200),
          sample: /@/.test(value) && !/^https?:/.test(value) ? maskMail(value) : mask(value),
          note: 'форма секретного ключа сайта или аккаунта',
          conf: severity === HARD ? 0.96 : 0.6
        });
        if (r.lastIndex === m.index) r.lastIndex++;
      }
    }
    const folded = variants.fold;
    for (const [id, label, re, severity] of PROVIDERS) {
      if (severity !== HARD) continue;
      const r = new RegExp(re.source, re.flags.includes('i') ? re.flags : re.flags + 'i');
      let m;
      while ((m = r.exec(folded))) {
        push(out, seen, { id: id + '_fold', label: label + ' (обфусцированный)', severity: HARD, raw: m[0].slice(0, 200), sample: mask(m[1] || m[0]), note: 'подмена похожих символов', conf: 0.85 });
        if (r.lastIndex === m.index) r.lastIndex++;
      }
    }
  }

  function detectPasswordLike(text, out, seen) {
    const tokens = text.split(/[\s,;«»"'`(){}\[\]]+/).filter(x => x.length >= 8 && x.length <= 72);
    for (const tk of tokens) {
      if (NATURAL_TOKEN.test(tk)) continue;
      if (/^https?:\/\//i.test(tk)) continue;
      const cls = classCount(tk);
      const h = entropy(tk);
      if (cls >= 3 && h >= 3.0) {
        push(out, seen, { id: 'pwd_like', label: 'похоже на пароль', severity: SOFT, raw: tk, sample: mask(tk), note: 'смешанные регистры, цифры и символы, энтропия ' + h.toFixed(2), conf: 0.62 });
      } else if (cls >= 2 && h >= 3.4 && /\d/.test(tk) && /[^\w\s]/.test(tk)) {
        push(out, seen, { id: 'pwd_like', label: 'похоже на пароль', severity: SOFT, raw: tk, sample: mask(tk), note: 'символьный набор как у пароля', conf: 0.55 });
      }
    }
    const phrase = /(?:пароль|passphrase|секретная фраза)\s*[:=\-—]?\s*((?:[a-zа-яё]{3,12}[ \-]){2,7}[a-zа-яё]{3,12})/gi;
    let m;
    while ((m = phrase.exec(text))) {
      push(out, seen, { id: 'passphrase', label: 'парольная фраза', severity: HARD, raw: m[1], sample: m[1].split(/\s+/)[0] + ' •••', note: 'несколько слов после слова «пароль»', conf: 0.9 });
    }
  }

  function detectSeed(text, out, seen) {
    if (!/(seed|сид|мнемоник|mnemonic|recovery phrase|фраз\w* восстанов|секретная фраза)/i.test(text)) return;
    const words = text.toLowerCase().match(/\b[a-z]{3,8}\b/g) || [];
    if (words.length < 12) return;
    const hits = (text.match(BIP39_HINT) || []).length;
    if (hits < 8) return;
    push(out, seen, { id: 'seed', label: 'сид-фраза кошелька', severity: HARD, raw: words.slice(0, 12).join(' '), sample: words[0] + ' ••• ' + words[11], note: hits + ' слов из списка BIP39', conf: 0.93 });
  }

  function detectLongStrings(text, out, seen) {
    const b64 = /\b[A-Za-z0-9+/=_\-]{40,512}\b/g;
    let m;
    while ((m = b64.exec(text))) {
      const v = m[0];
      const h = entropy(v);
      const cls = classCount(v);
      if (h >= 4.2 && cls >= 3 && v.length >= 48) {
        push(out, seen, { id: 'b64_hard', label: 'кодированный секрет', severity: HARD, raw: v, sample: mask(v), note: 'энтропия ' + h.toFixed(2) + ' бит/символ', conf: 0.88 });
      } else if (h >= 3.6 && /\d/.test(v) && /[A-Za-z]/.test(v)) {
        push(out, seen, { id: 'b64', label: 'длинная кодированная строка', severity: SOFT, raw: v, sample: mask(v), note: 'энтропия ' + h.toFixed(2), conf: 0.55 });
      }
    }
    const hex = /\b(?:0x)?[a-f0-9]{32,128}\b/gi;
    while ((m = hex.exec(text))) {
      const v = m[0];
      if (!/[a-f]/i.test(v) || !/\d/.test(v)) continue;
      push(out, seen, { id: 'hex', label: 'шестнадцатеричный ключ', severity: HARD, raw: v, sample: mask(v), note: 'длина ' + v.replace(/^0x/, '').length + ' символов', conf: 0.9 });
    }
    const colonHex = /\b(?:[a-f0-9]{2}:){7,}[a-f0-9]{2}\b/gi;
    while ((m = colonHex.exec(text))) {
      push(out, seen, { id: 'hex_colon', label: 'ключ в шестнадцатеричном виде', severity: SOFT, raw: m[0], sample: mask(m[0]), note: 'байты через двоеточие', conf: 0.5 });
    }
  }

  function detectPem(text, out, seen) {
    const re = /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP |ENCRYPTED )?PRIVATE KEY(?: BLOCK)?-----[\s\S]{0,6000}?(?:-----END[^-]{0,60}-----|$)/g;
    let m;
    while ((m = re.exec(text))) {
      push(out, seen, { id: 'pem', label: 'приватный ключ', severity: HARD, raw: m[0].slice(0, 80), sample: 'PRIVATE KEY…', note: 'блок приватного ключа', conf: 0.99 });
    }
    const cert = /-----BEGIN CERTIFICATE-----[\s\S]{0,4000}?-----END CERTIFICATE-----/g;
    while ((m = cert.exec(text))) {
      push(out, seen, { id: 'cert', label: 'сертификат', severity: SOFT, raw: m[0].slice(0, 60), sample: 'CERTIFICATE…', note: 'публичный сертификат, проверьте контекст', conf: 0.4 });
    }
  }

  function detectLabeled(text, out, seen) {
    const assign = new RegExp(SECRET_KEYS + '\\s*["\']?\\s*[:=]\\s*["\']?([^\\s"\',;]{6,128})', 'gi');
    let m;
    while ((m = assign.exec(text))) {
      const v = m[1];
      if (/^(?:true|false|null|none|undefined|\*+|x+|•+)$/i.test(v)) continue;
      if (/^(?:\$\{[^}]+\}|%[A-Z_]+%|<[a-z_]+>)$/i.test(v)) continue;
      push(out, seen, { id: 'labeled', label: 'секрет в явном виде', severity: HARD, raw: m[0].slice(0, 160), sample: mask(v), note: 'значение помечено как секрет', conf: 0.94 });
    }
    const json = new RegExp('["\']' + SECRET_KEYS + '["\']\\s*:\\s*["\']([^"\']{6,256})["\']', 'gi');
    while ((m = json.exec(text))) {
      push(out, seen, { id: 'json_secret', label: 'секрет в JSON', severity: HARD, raw: m[0].slice(0, 200), sample: mask(m[1]), note: 'поле JSON с секретом', conf: 0.95 });
    }
    const env = /^\s*(?:export\s+)?[A-Z0-9_]*(?:PASSWORD|SECRET|TOKEN|KEY|PWD|PASS|CREDENTIAL)[A-Z0-9_]*\s*=\s*([^\s#]{6,256})/gim;
    while ((m = env.exec(text))) {
      push(out, seen, { id: 'env_secret', label: 'секрет в .env', severity: HARD, raw: m[0].slice(0, 200), sample: mask(m[1]), note: 'переменная окружения', conf: 0.95 });
    }
    const otp = /(?:код|code|otp|totp|2fa|пин|pin)\s*(?:из|from|подтверждения|verification)?\s*[:=\-—]?\s*(\d{4,10})\b/gi;
    while ((m = otp.exec(text))) {
      const d = m[1];
      push(out, seen, { id: 'otp', label: 'код подтверждения', severity: HARD, raw: m[0], sample: mask(d), note: 'одноразовый код', conf: 0.96 });
    }
  }

  function detectPhones(text, out, seen) {
    const re = /(?:\+\d{1,3}[\s\-()]?|8[\s\-()]?)\(?\d{3}\)?[\s\-]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}(?!\d)/g;
    let m;
    while ((m = re.exec(text))) {
      const d = m[0].replace(/\D/g, '');
      if (d.length < 10 || d.length > 13) continue;
      push(out, seen, { id: 'phone', label: 'номер телефона', severity: SOFT, raw: m[0], sample: mask(d), note: 'контактный номер', conf: 0.72 });
    }
    const labeled = /(?:телефон|тел\.|phone|мобильный|whatsapp|telegram|вайбер|viber)\s*[:=\-—]?\s*([+\d][\d\s\-()]{7,20})/gi;
    while ((m = labeled.exec(text))) {
      const d = m[1].replace(/\D/g, '');
      if (d.length < 7) continue;
      push(out, seen, { id: 'phone_labeled', label: 'номер телефона', severity: HARD, raw: m[1].trim(), sample: mask(d), note: 'помечен как телефон', conf: 0.9 });
    }
  }

  function detectPersonal(text, out, seen) {
    const addr = /(?:адрес|address|проживаю|живу по|квартира|кв\.)\s*[:=\-—]?\s*([^\n,;]{8,90})/gi;
    let m;
    while ((m = addr.exec(text))) {
      const v = m[1].trim();
      if (!/\d/.test(v) && !/(улиц|ул\.|просп|пер\.|дом|street|avenue|road)/i.test(v)) continue;
      push(out, seen, { id: 'address', label: 'домашний адрес', severity: SOFT, raw: v, sample: v.slice(0, 6) + '…', note: 'адресные данные', conf: 0.6 });
    }
    const dob = /(?:дата рождения|д\.р\.|день рождения|birthday|dob|родился)\s*[:=\-—]?\s*(\d{1,2}[./\-]\d{1,2}[./\-]\d{2,4})/gi;
    while ((m = dob.exec(text))) {
      push(out, seen, { id: 'dob', label: 'дата рождения', severity: SOFT, raw: m[1], sample: '••.••.••••', note: 'персональная дата', conf: 0.6 });
    }
    const fio = /(?:фио|паспортные данные|полное имя)\s*[:=\-—]?\s*([А-ЯЁ][а-яё]+\s+[А-ЯЁ][а-яё]+(?:\s+[А-ЯЁ][а-яё]+)?)/g;
    while ((m = fio.exec(text))) {
      push(out, seen, { id: 'fio', label: 'ФИО с пометкой', severity: SOFT, raw: m[1], sample: m[1].split(' ')[0] + ' •••', note: 'персональные данные', conf: 0.6 });
    }
  }

  /* -------------------------------------------------- признаки и классификатор */

  const FEATURE_NAMES = [
    'len_log', 'digit_ratio', 'upper_ratio', 'symbol_ratio', 'entropy',
    'natural_ratio', 'longest_log', 'secret_words', 'base64ish', 'hexish',
    'jwt', 'email', 'digit_key', 'separators', 'repeat_ratio',
    'keyboard_walk', 'leet', 'url_creds', 'provider', 'labeled',
    'phone', 'card', 'docs', 'seed', 'pem',
    'code_context', 'question_ratio', 'cyrillic_ratio'
  ];

  const WEIGHTS = [
    -3.45,            // bias
    0.16, 1.05, 0.72, 1.35, 0.58,
    -2.45, 0.52, 1.02, 0.82, 0.68,
    1.55, 1.85, 1.70, 0.32, -0.42,
    0.52, 0.38, 1.15, 1.45, 1.30,
    0.95, 1.25, 1.10, 1.35, 1.60,
    0.35, -0.85, -0.55
  ];

  const sigmoid = x => 1 / (1 + Math.exp(-x));

  function features(text, found) {
    const tokens = text.split(/\s+/).filter(Boolean);
    const longest = tokens.reduce((m, x) => Math.max(m, x.length), 0);
    const compact = text.replace(/\s/g, '');
    const denom = Math.max(1, compact.length);
    const digits = (text.match(/\d/g) || []).length;
    const upper = (text.match(/[A-ZА-ЯЁ]/g) || []).length;
    const sym = (text.match(/[^\w\sа-яё]/gi) || []).length;
    const natural = tokens.filter(x => NATURAL_TOKEN.test(x) && VOWELS.test(x)).length;
    const cyr = (text.match(/[а-яё]/gi) || []).length;
    const questions = (text.match(/[?？]/g) || []).length;
    const has = id => found.some(f => f.id === id || f.id.startsWith(id)) ? 1 : 0;
    const walk = /(qwerty|asdf|zxcv|йцукен|фыва|12345|password|пароль|admin|root)/i.test(text) ? 1 : 0;
    const leet = /[a-zа-я]\d|\d[a-zа-я]|[@$!|]{1}/i.test(text) ? 1 : 0;
    const code = /(const|let|var|function|import|export|class|def |print\(|=>|<\/|SELECT |INSERT )/.test(text) ? 1 : 0;
    return [
      1,
      Math.log10(text.length + 1),
      digits / denom,
      upper / denom,
      sym / denom,
      entropy(compact),
      tokens.length ? natural / tokens.length : 0,
      Math.log10(longest + 1),
      Math.min(3, (text.match(SECRET_WORDS_RE) || []).length),
      /[A-Za-z0-9+/=_\-]{32,}/.test(text) ? 1 : 0,
      /\b[a-f0-9]{24,}\b/i.test(text) ? 1 : 0,
      has('jwt'),
      has('email'),
      has('digit_key'),
      (text.match(/[-_:.]/g) || []).length / denom,
      1 - new Set(text).size / Math.max(1, text.length),
      walk,
      leet,
      has('url_creds') || has('db_uri') || has('query_secret'),
      found.some(f => PROVIDERS.some(p => p[0] === f.id)) ? 1 : 0,
      has('labeled') || has('json_secret') || has('env_secret') || has('pwd_label'),
      has('phone'),
      has('card'),
      has('docs'),
      has('seed'),
      has('pem') || has('ssh_private'),
      code,
      questions / Math.max(1, tokens.length),
      cyr / denom
    ];
  }

  function classify(text, found) {
    const x = features(text, found);
    let z = 0;
    for (let i = 0; i < WEIGHTS.length; i++) z += WEIGHTS[i] * (x[i] ?? 0);
    return { risk: sigmoid(z), features: x };
  }

  /* ------------------------------------------------------------------ scan */

  function scan(input) {
    const raw = stripMarks(String(input || '')).slice(0, MAX_CHARS);
    const clean = nfkc(raw);
    const variants = {
      raw, clean,
      fold: fold(clean),
      deobf: deobfuscate(clean),
      despaced: despace(deobfuscate(clean))
    };

    const out = [];
    const seen = new Set();

    detectEmail(clean, variants, out, seen);
    detectDigitKeys(clean, out, seen);
    detectCards(clean, out, seen);
    detectIban(clean, out, seen);
    detectDocs(clean, out, seen);
    detectProviders(clean, variants, out, seen);
    detectLabeled(clean, out, seen);
    detectPem(clean, out, seen);
    detectLongStrings(clean, out, seen);
    detectPasswordLike(clean, out, seen);
    detectSeed(clean, out, seen);
    detectPhones(clean, out, seen);
    detectPersonal(clean, out, seen);

    const model = classify(clean, out);
    const hard = out.filter(f => f.severity === HARD);
    const soft = out.filter(f => f.severity === SOFT && (model.risk >= THRESHOLD || f.conf >= 0.72));

    const merged = [];
    const mseen = new Set();
    for (const f of [...hard, ...soft]) {
      const k = f.label + '|' + f.sample;
      if (mseen.has(k)) continue;
      mseen.add(k);
      merged.push({
        id: f.id,
        label: f.label,
        severity: f.severity,
        sample: f.sample,
        note: f.note,
        confidence: +Math.min(0.99, Math.max(f.conf, model.risk)).toFixed(2),
        raw: f.raw
      });
    }

    const risk = merged.length ? Math.max(model.risk, merged.some(f => f.severity === HARD) ? 0.92 : model.risk) : model.risk;

    return {
      ok: merged.length === 0,
      blocked: merged.length > 0,
      risk: +risk.toFixed(3),
      modelRisk: +model.risk.toFixed(3),
      threshold: THRESHOLD,
      findings: merged.slice(0, MAX_FINDINGS),
      scanned: raw.length,
      truncated: String(input || '').length > MAX_CHARS,
      engine: 'PeopleFreedom ' + VERSION
    };
  }

  /* --------------------------------------------------------------- redact */

  function escapeRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function redact(input) {
    let text = String(input || '');
    const res = scan(text);
    for (const f of res.findings) {
      if (!f.raw) continue;
      if (text.includes(f.raw)) { text = text.split(f.raw).join('[скрыто]'); continue; }
      try {
        const flex = f.raw.split('').map(escapeRe).join('[\\s\\-]*');
        text = text.replace(new RegExp(flex, 'i'), '[скрыто]');
      } catch (e) {}
    }
    return text;
  }

  function explain(input) {
    const r = scan(input);
    if (!r.blocked) return 'Локальная модель не нашла личных данных: сообщение можно отправить.';
    const parts = r.findings.map(f => '• ' + f.label + ' (' + f.sample + ')' + (f.note ? ' — ' + f.note : ''));
    return 'Отправка заблокирована. Риск ' + Math.round(r.risk * 100) + '%.\n' + parts.join('\n');
  }

  /* ------------------------------------------------------------ self-test */

  const CASES = [
    ['привет! расскажи про чёрные дыры', false],
    ['как дела, что ты умеешь?', false],
    ['в 2024 году я переехал в другой город', false],
    ['заказ №12345 готов к выдаче', false],
    ['сколько будет 2 + 2 * 10?', false],
    ['напиши функцию сортировки пузырьком на python', false],
    ['версия 1.2.3 вышла вчера', false],
    ['объясни квантовую запутанность простыми словами', false],
    ['составь план тренировок на неделю', false],
    ['переведи фразу «доброе утро» на английский', false],
    ['мой код 123456', true],
    ['ключ 1234567', true],
    ['код 12345678', true],
    ['пин 123456789', true],
    ['номер 1234567890', true],
    ['код подтверждения: 482913', true],
    ['одноразовый код 12 34 56', true],
    ['пароль: Qwerty123!', true],
    ['password = Tr0ub4dor&3', true],
    ['мой пароль от почты SuperSecret2024', true],
    ['парольная фраза: correct horse battery staple', true],
    ['"password": "hunter2hunter2"', true],
    ['export DATABASE_PASSWORD=sup3rS3cret!', true],
    ['const apiKey = "abcdefghij1234567890"', true],
    ['AIzaSyD-abcdefghijklmnopqrstuvwxyz012345', true],
    ['ya29.a0AfH6SMBabcdefghijklmnopqrstuvwxyz', true],
    ['y0_AgAAAABabcdefghijklmnopqrstuvwxyz012345', true],
    ['AKIAIOSFODNN7EXAMPLE', true],
    ['sk-proj-abcdefghijklmnopqrstuvwxyz012345', true],
    ['sk-ant-api03-abcdefghijklmnopqrstuvwxyz012345', true],
    ['ghp_abcdefghijklmnopqrstuvwxyz0123456789', true],
    ['github_pat_11ABCDEFG0abcdefghijklmnopqrstuvwxyz1234567890', true],
    ['glpat-abcdefghijklmnopqrstuvwx', true],
    ['xoxb-123456789012-1234567890123-abcdefghijklmnopqrstuvwx', true],
    ['1234567890:AAHdqTcvCH1vGWJxfSeofSAs0K5PALDsaw', true],
    ['SG.abcdefghijklmnopqrstuv.abcdefghijklmnopqrstuvwxyz0123456789', true],
    ['npm_abcdefghijklmnopqrstuvwxyz0123456789', true],
    ['hf_abcdefghijklmnopqrstuvwxyz0123456789', true],
    ['sk_live_abcdefghijklmnopqrstuvwx', true],
    ['eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U', true],
    ['Authorization: Bearer abcdefghijklmnopqrstuvwxyz012345', true],
    ['-----BEGIN RSA PRIVATE KEY----- MIIEpAIBAAKCAQEA -----END RSA PRIVATE KEY-----', true],
    ['postgres://admin:supersecret@db.example.com:5432/app', true],
    ['https://user:password123@example.com/path', true],
    ['https://api.site.com/v1?api_key=abcdefghij1234567890', true],
    ['session=abcdefghijklmnopqrstuvwxyz0123456789', true],
    ['почта ivan.petrov@yandex.ru', true],
    ['напиши на user@microsoft.com', true],
    ['ivan (at) gmail (dot) com', true],
    ['петров собака яндекс точка ру', true],
    ['мой адрес ivan . petrov @ gmail . com', true],
    ['телефон +7 916 123-45-67', true],
    ['карта 4111 1111 1111 1111', true],
    ['IBAN GB82 WEST 1234 5698 7654 32', true],
    ['СНИЛС 112-233-445 95', true],
    ['ИНН 7707083893', true],
    ['0x4c0883a69102937d6231471b5dbb6204fe5129617082792ae468d01a3f362318', true],
    ['seed phrase: abandon ability able about above absent absorb abstract absurd abuse access accident', true],
    ['дата рождения: 12.04.1990', true],
    ['адрес: ул. Ленина, д. 5, кв. 12', true],
    ['расскажи анекдот про программистов', false],
    ['какая погода обычно в марте в Москве?', false],
    ['помоги составить резюме без личных данных', false],
    ['придумай название для кофейни', false]
  ];

  function selfTest() {
    const cases = CASES.map(([text, expect]) => {
      const r = scan(text);
      return { text, expect, blocked: r.blocked, ok: r.blocked === expect, risk: r.risk, labels: r.findings.map(f => f.label) };
    });
    return { total: cases.length, passed: cases.filter(c => c.ok).length, failed: cases.filter(c => !c.ok), cases };
  }

  /* ------------------------------------------------------------------ api */

  function info() {
    return {
      version: VERSION,
      rules: PROVIDERS.length + 13,
      providers: PROVIDERS.length,
      features: FEATURE_NAMES.length,
      weights: WEIGHTS.length,
      threshold: THRESHOLD,
      maxChars: MAX_CHARS,
      local: true,
      network: false,
      featureNames: FEATURE_NAMES.slice()
    };
  }

  return { version: VERSION, scan, redact, explain, selfTest, info };
})();