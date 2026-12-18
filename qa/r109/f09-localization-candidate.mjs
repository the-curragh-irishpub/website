// R109-F09 candidate only. Offline reproduction, no network or deployment.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
export const receipt={
  "version": "R109-F09",
  "date": "2026-12-14",
  "parent": "be2af3b36a00dcdac32ab25b673ac5e5bf221101",
  "source": {
    "f08Blob": "92e0de585dcf9919b4d7c9349adc427c86c6adf7",
    "f07Blob": "24b134b5cfd8734b7ddcedb8562cddb498923c79",
    "originalCandidateBlob": "8f292efacd1be7a5ef216ce13ac4462a3635f951",
    "workerBlob": "bf98e5860b37367d6f235acacc5bebf8759f4cc8",
    "sourceRef": "c2b78899f3baf0ad1dd830e37afa1c4564071603",
    "htmlAsset": "/__r107_static/5664e30bfd5138a849040c2cad97b2e172f8652ef326e8b8479816b0057faaeb/index.html",
    "jsAsset": "/__r107_static/a43261222e9dec4fd0e8f2bc86100af866bd901d0e21ea4da1c9f6a953843042/content.js"
  },
  "scope": "Isolated offline patch generator and executable JS regression harness. No production runtime files changed. Actual exact pinned renderer executed against DOM double; synthetic approval fixture only. No live HTTP or real browser.",
  "tests": {
    "pass": 217,
    "total": 217,
    "results": [
      {
        "name": "original JavaScript parses",
        "pass": true
      },
      {
        "name": "patched JavaScript parses",
        "pass": true
      },
      {
        "name": "empty approvals leave noscript unchanged",
        "pass": true
      },
      {
        "name": "synthetic approved noscript all seven locales",
        "pass": true
      },
      {
        "name": "preview candidate cannot populate noscript",
        "pass": true
      },
      {
        "name": "noscript preserves private robots tag",
        "pass": true
      },
      {
        "name": "noscript escapes markup",
        "pass": true
      },
      {
        "name": "no candidate translation baked into JS or HTML",
        "pass": true
      },
      {
        "name": "ui-76 en exact approved",
        "pass": true
      },
      {
        "name": "ui-76 en candidate denied",
        "pass": true
      },
      {
        "name": "ui-76 en missing denied",
        "pass": true
      },
      {
        "name": "ui-76 en stale denied",
        "pass": true
      },
      {
        "name": "ui-76 zh-Hans exact approved",
        "pass": true
      },
      {
        "name": "ui-76 zh-Hans candidate denied",
        "pass": true
      },
      {
        "name": "ui-76 zh-Hans missing denied",
        "pass": true
      },
      {
        "name": "ui-76 zh-Hans stale denied",
        "pass": true
      },
      {
        "name": "ui-76 ko exact approved",
        "pass": true
      },
      {
        "name": "ui-76 ko candidate denied",
        "pass": true
      },
      {
        "name": "ui-76 ko missing denied",
        "pass": true
      },
      {
        "name": "ui-76 ko stale denied",
        "pass": true
      },
      {
        "name": "ui-76 pt exact approved",
        "pass": true
      },
      {
        "name": "ui-76 pt candidate denied",
        "pass": true
      },
      {
        "name": "ui-76 pt missing denied",
        "pass": true
      },
      {
        "name": "ui-76 pt stale denied",
        "pass": true
      },
      {
        "name": "ui-76 fr exact approved",
        "pass": true
      },
      {
        "name": "ui-76 fr candidate denied",
        "pass": true
      },
      {
        "name": "ui-76 fr missing denied",
        "pass": true
      },
      {
        "name": "ui-76 fr stale denied",
        "pass": true
      },
      {
        "name": "ui-76 de exact approved",
        "pass": true
      },
      {
        "name": "ui-76 de candidate denied",
        "pass": true
      },
      {
        "name": "ui-76 de missing denied",
        "pass": true
      },
      {
        "name": "ui-76 de stale denied",
        "pass": true
      },
      {
        "name": "ui-76 Japanese",
        "pass": true
      },
      {
        "name": "ui-77 en exact approved",
        "pass": true
      },
      {
        "name": "ui-77 en candidate denied",
        "pass": true
      },
      {
        "name": "ui-77 en missing denied",
        "pass": true
      },
      {
        "name": "ui-77 en stale denied",
        "pass": true
      },
      {
        "name": "ui-77 zh-Hans exact approved",
        "pass": true
      },
      {
        "name": "ui-77 zh-Hans candidate denied",
        "pass": true
      },
      {
        "name": "ui-77 zh-Hans missing denied",
        "pass": true
      },
      {
        "name": "ui-77 zh-Hans stale denied",
        "pass": true
      },
      {
        "name": "ui-77 ko exact approved",
        "pass": true
      },
      {
        "name": "ui-77 ko candidate denied",
        "pass": true
      },
      {
        "name": "ui-77 ko missing denied",
        "pass": true
      },
      {
        "name": "ui-77 ko stale denied",
        "pass": true
      },
      {
        "name": "ui-77 pt exact approved",
        "pass": true
      },
      {
        "name": "ui-77 pt candidate denied",
        "pass": true
      },
      {
        "name": "ui-77 pt missing denied",
        "pass": true
      },
      {
        "name": "ui-77 pt stale denied",
        "pass": true
      },
      {
        "name": "ui-77 fr exact approved",
        "pass": true
      },
      {
        "name": "ui-77 fr candidate denied",
        "pass": true
      },
      {
        "name": "ui-77 fr missing denied",
        "pass": true
      },
      {
        "name": "ui-77 fr stale denied",
        "pass": true
      },
      {
        "name": "ui-77 de exact approved",
        "pass": true
      },
      {
        "name": "ui-77 de candidate denied",
        "pass": true
      },
      {
        "name": "ui-77 de missing denied",
        "pass": true
      },
      {
        "name": "ui-77 de stale denied",
        "pass": true
      },
      {
        "name": "ui-77 Japanese",
        "pass": true
      },
      {
        "name": "ui-78 en exact approved",
        "pass": true
      },
      {
        "name": "ui-78 en candidate denied",
        "pass": true
      },
      {
        "name": "ui-78 en missing denied",
        "pass": true
      },
      {
        "name": "ui-78 en stale denied",
        "pass": true
      },
      {
        "name": "ui-78 zh-Hans exact approved",
        "pass": true
      },
      {
        "name": "ui-78 zh-Hans candidate denied",
        "pass": true
      },
      {
        "name": "ui-78 zh-Hans missing denied",
        "pass": true
      },
      {
        "name": "ui-78 zh-Hans stale denied",
        "pass": true
      },
      {
        "name": "ui-78 ko exact approved",
        "pass": true
      },
      {
        "name": "ui-78 ko candidate denied",
        "pass": true
      },
      {
        "name": "ui-78 ko missing denied",
        "pass": true
      },
      {
        "name": "ui-78 ko stale denied",
        "pass": true
      },
      {
        "name": "ui-78 pt exact approved",
        "pass": true
      },
      {
        "name": "ui-78 pt candidate denied",
        "pass": true
      },
      {
        "name": "ui-78 pt missing denied",
        "pass": true
      },
      {
        "name": "ui-78 pt stale denied",
        "pass": true
      },
      {
        "name": "ui-78 fr exact approved",
        "pass": true
      },
      {
        "name": "ui-78 fr candidate denied",
        "pass": true
      },
      {
        "name": "ui-78 fr missing denied",
        "pass": true
      },
      {
        "name": "ui-78 fr stale denied",
        "pass": true
      },
      {
        "name": "ui-78 de exact approved",
        "pass": true
      },
      {
        "name": "ui-78 de candidate denied",
        "pass": true
      },
      {
        "name": "ui-78 de missing denied",
        "pass": true
      },
      {
        "name": "ui-78 de stale denied",
        "pass": true
      },
      {
        "name": "ui-78 Japanese",
        "pass": true
      },
      {
        "name": "ui-79 en exact approved",
        "pass": true
      },
      {
        "name": "ui-79 en candidate denied",
        "pass": true
      },
      {
        "name": "ui-79 en missing denied",
        "pass": true
      },
      {
        "name": "ui-79 en stale denied",
        "pass": true
      },
      {
        "name": "ui-79 zh-Hans exact approved",
        "pass": true
      },
      {
        "name": "ui-79 zh-Hans candidate denied",
        "pass": true
      },
      {
        "name": "ui-79 zh-Hans missing denied",
        "pass": true
      },
      {
        "name": "ui-79 zh-Hans stale denied",
        "pass": true
      },
      {
        "name": "ui-79 ko exact approved",
        "pass": true
      },
      {
        "name": "ui-79 ko candidate denied",
        "pass": true
      },
      {
        "name": "ui-79 ko missing denied",
        "pass": true
      },
      {
        "name": "ui-79 ko stale denied",
        "pass": true
      },
      {
        "name": "ui-79 pt exact approved",
        "pass": true
      },
      {
        "name": "ui-79 pt candidate denied",
        "pass": true
      },
      {
        "name": "ui-79 pt missing denied",
        "pass": true
      },
      {
        "name": "ui-79 pt stale denied",
        "pass": true
      },
      {
        "name": "ui-79 fr exact approved",
        "pass": true
      },
      {
        "name": "ui-79 fr candidate denied",
        "pass": true
      },
      {
        "name": "ui-79 fr missing denied",
        "pass": true
      },
      {
        "name": "ui-79 fr stale denied",
        "pass": true
      },
      {
        "name": "ui-79 de exact approved",
        "pass": true
      },
      {
        "name": "ui-79 de candidate denied",
        "pass": true
      },
      {
        "name": "ui-79 de missing denied",
        "pass": true
      },
      {
        "name": "ui-79 de stale denied",
        "pass": true
      },
      {
        "name": "ui-79 Japanese",
        "pass": true
      },
      {
        "name": "ui-80 en exact approved",
        "pass": true
      },
      {
        "name": "ui-80 en candidate denied",
        "pass": true
      },
      {
        "name": "ui-80 en missing denied",
        "pass": true
      },
      {
        "name": "ui-80 en stale denied",
        "pass": true
      },
      {
        "name": "ui-80 zh-Hans exact approved",
        "pass": true
      },
      {
        "name": "ui-80 zh-Hans candidate denied",
        "pass": true
      },
      {
        "name": "ui-80 zh-Hans missing denied",
        "pass": true
      },
      {
        "name": "ui-80 zh-Hans stale denied",
        "pass": true
      },
      {
        "name": "ui-80 ko exact approved",
        "pass": true
      },
      {
        "name": "ui-80 ko candidate denied",
        "pass": true
      },
      {
        "name": "ui-80 ko missing denied",
        "pass": true
      },
      {
        "name": "ui-80 ko stale denied",
        "pass": true
      },
      {
        "name": "ui-80 pt exact approved",
        "pass": true
      },
      {
        "name": "ui-80 pt candidate denied",
        "pass": true
      },
      {
        "name": "ui-80 pt missing denied",
        "pass": true
      },
      {
        "name": "ui-80 pt stale denied",
        "pass": true
      },
      {
        "name": "ui-80 fr exact approved",
        "pass": true
      },
      {
        "name": "ui-80 fr candidate denied",
        "pass": true
      },
      {
        "name": "ui-80 fr missing denied",
        "pass": true
      },
      {
        "name": "ui-80 fr stale denied",
        "pass": true
      },
      {
        "name": "ui-80 de exact approved",
        "pass": true
      },
      {
        "name": "ui-80 de candidate denied",
        "pass": true
      },
      {
        "name": "ui-80 de missing denied",
        "pass": true
      },
      {
        "name": "ui-80 de stale denied",
        "pass": true
      },
      {
        "name": "ui-80 Japanese",
        "pass": true
      },
      {
        "name": "ui-81 en exact approved",
        "pass": true
      },
      {
        "name": "ui-81 en candidate denied",
        "pass": true
      },
      {
        "name": "ui-81 en missing denied",
        "pass": true
      },
      {
        "name": "ui-81 en stale denied",
        "pass": true
      },
      {
        "name": "ui-81 zh-Hans exact approved",
        "pass": true
      },
      {
        "name": "ui-81 zh-Hans candidate denied",
        "pass": true
      },
      {
        "name": "ui-81 zh-Hans missing denied",
        "pass": true
      },
      {
        "name": "ui-81 zh-Hans stale denied",
        "pass": true
      },
      {
        "name": "ui-81 ko exact approved",
        "pass": true
      },
      {
        "name": "ui-81 ko candidate denied",
        "pass": true
      },
      {
        "name": "ui-81 ko missing denied",
        "pass": true
      },
      {
        "name": "ui-81 ko stale denied",
        "pass": true
      },
      {
        "name": "ui-81 pt exact approved",
        "pass": true
      },
      {
        "name": "ui-81 pt candidate denied",
        "pass": true
      },
      {
        "name": "ui-81 pt missing denied",
        "pass": true
      },
      {
        "name": "ui-81 pt stale denied",
        "pass": true
      },
      {
        "name": "ui-81 fr exact approved",
        "pass": true
      },
      {
        "name": "ui-81 fr candidate denied",
        "pass": true
      },
      {
        "name": "ui-81 fr missing denied",
        "pass": true
      },
      {
        "name": "ui-81 fr stale denied",
        "pass": true
      },
      {
        "name": "ui-81 de exact approved",
        "pass": true
      },
      {
        "name": "ui-81 de candidate denied",
        "pass": true
      },
      {
        "name": "ui-81 de missing denied",
        "pass": true
      },
      {
        "name": "ui-81 de stale denied",
        "pass": true
      },
      {
        "name": "ui-81 Japanese",
        "pass": true
      },
      {
        "name": "prototype key denied",
        "pass": true
      },
      {
        "name": "inherited catalog entry denied",
        "pass": true
      },
      {
        "name": "inherited language denied",
        "pass": true
      },
      {
        "name": "wrong kind denied",
        "pass": true
      },
      {
        "name": "blank denied",
        "pass": true
      },
      {
        "name": "non-string denied",
        "pass": true
      },
      {
        "name": "oversize denied",
        "pass": true
      },
      {
        "name": "unknown locale denied",
        "pass": true
      },
      {
        "name": "source drift fails closed",
        "pass": true
      },
      {
        "name": "test instrumentation attached",
        "pass": true
      },
      {
        "name": "renderer ja document locale",
        "pass": true
      },
      {
        "name": "renderer ja partial text",
        "pass": true
      },
      {
        "name": "renderer ja accessibility label",
        "pass": true
      },
      {
        "name": "renderer en document locale",
        "pass": true
      },
      {
        "name": "renderer en partial text",
        "pass": true
      },
      {
        "name": "renderer en accessibility label",
        "pass": true
      },
      {
        "name": "renderer en fixed address",
        "pass": true
      },
      {
        "name": "renderer en fixed hours",
        "pass": true
      },
      {
        "name": "renderer en event detail",
        "pass": true
      },
      {
        "name": "renderer zh-Hans document locale",
        "pass": true
      },
      {
        "name": "renderer zh-Hans partial text",
        "pass": true
      },
      {
        "name": "renderer zh-Hans accessibility label",
        "pass": true
      },
      {
        "name": "renderer zh-Hans fixed address",
        "pass": true
      },
      {
        "name": "renderer zh-Hans fixed hours",
        "pass": true
      },
      {
        "name": "renderer zh-Hans event detail",
        "pass": true
      },
      {
        "name": "renderer ko document locale",
        "pass": true
      },
      {
        "name": "renderer ko partial text",
        "pass": true
      },
      {
        "name": "renderer ko accessibility label",
        "pass": true
      },
      {
        "name": "renderer ko fixed address",
        "pass": true
      },
      {
        "name": "renderer ko fixed hours",
        "pass": true
      },
      {
        "name": "renderer ko event detail",
        "pass": true
      },
      {
        "name": "renderer pt document locale",
        "pass": true
      },
      {
        "name": "renderer pt partial text",
        "pass": true
      },
      {
        "name": "renderer pt accessibility label",
        "pass": true
      },
      {
        "name": "renderer pt fixed address",
        "pass": true
      },
      {
        "name": "renderer pt fixed hours",
        "pass": true
      },
      {
        "name": "renderer pt event detail",
        "pass": true
      },
      {
        "name": "renderer fr document locale",
        "pass": true
      },
      {
        "name": "renderer fr partial text",
        "pass": true
      },
      {
        "name": "renderer fr accessibility label",
        "pass": true
      },
      {
        "name": "renderer fr fixed address",
        "pass": true
      },
      {
        "name": "renderer fr fixed hours",
        "pass": true
      },
      {
        "name": "renderer fr event detail",
        "pass": true
      },
      {
        "name": "renderer de document locale",
        "pass": true
      },
      {
        "name": "renderer de partial text",
        "pass": true
      },
      {
        "name": "renderer de accessibility label",
        "pass": true
      },
      {
        "name": "renderer de fixed address",
        "pass": true
      },
      {
        "name": "renderer de fixed hours",
        "pass": true
      },
      {
        "name": "renderer de event detail",
        "pass": true
      },
      {
        "name": "existing static translation preserved",
        "pass": true
      },
      {
        "name": "owner dynamic translation preserved",
        "pass": true
      },
      {
        "name": "actual renderer denies fixed candidate",
        "pass": true
      },
      {
        "name": "actual renderer status Japanese fallback",
        "pass": true
      },
      {
        "name": "actual renderer does not use dynamic dictionary for fixed event label",
        "pass": true
      },
      {
        "name": "failure clears stale map",
        "pass": true
      },
      {
        "name": "failure restores fixed provenance",
        "pass": true
      },
      {
        "name": "failure translated",
        "pass": true
      },
      {
        "name": "Japanese return resets status",
        "pass": true
      },
      {
        "name": "loaded hides both statuses",
        "pass": true
      }
    ]
  },
  "candidateExtension": {
    "keys": [
      "ui-76",
      "ui-77",
      "ui-78",
      "ui-79",
      "ui-80",
      "ui-81"
    ],
    "rows": 36,
    "approved": 0
  },
  "implemented": [
    "partial/failure status locale and lang; fixed address/hours fallback provenance; fixed event details label; associated language label; approved-only build-time noscript variants; fail-closed source anchors"
  ],
  "deferred": [
    "F08-06 initial pending-hours distinction",
    "F08-09 aside accessible label",
    "F08-10 missing translation note wording",
    "F08-11/12 metadata",
    "real no-JS, screen-reader and visual/browser QA",
    "owner/native review and approval of fixed six keys",
    "dynamic source inventory"
  ],
  "limitations": [
    "Only worker blob and asset path pins checked in this run; Node CLI performs individual SHA256 checks before writing local candidate assets, not executed here.",
    "DOM double tests actual renderLanguage and clearFailedContent but not full apply/renderExtras or network failure paths. No independent QA.",
    "No approved foreign label is embedded by default; synthetic fixture is not owner approval. For no-JS, compiled approved catalog must be supplied at future controlled build, not runtime.",
    "No deploy, integration, approval, permission or billing changes."
  ],
  "next": "R109-F10: run local Node generator against exact source with SHA256, actual Chromium tests of complete candidate HTML/JS with synthetic fixture, failures and no-JS; verify exact compiler integration and no candidate leak, then independent review. Do not activate."
};
export const candidateExtension={
  "version": 1,
  "status": "preview-candidate",
  "entries": {
    "ui-76": {
      "source": "一部の店舗情報を読み込めませんでした。表示されない情報は店舗へご確認ください。",
      "kind": "text",
      "translations": {
        "en": "Some pub information could not be loaded. Please contact the pub for any missing details.",
        "zh-Hans": "部分酒吧信息未能加载。未显示的信息请向酒吧确认。",
        "ko": "일부 매장 정보를 불러오지 못했습니다. 표시되지 않는 정보는 매장에 문의해 주세요.",
        "pt": "Não foi possível carregar algumas informações do pub. Consulte o estabelecimento sobre os detalhes que não aparecem.",
        "fr": "Certaines informations du pub n’ont pas pu être chargées. Veuillez vous renseigner auprès du pub pour les informations manquantes.",
        "de": "Einige Informationen zum Pub konnten nicht geladen werden. Bitte erkundigen Sie sich beim Pub nach den fehlenden Angaben."
      }
    },
    "ui-77": {
      "source": "店舗情報を読み込めませんでした。再読み込みするか、店舗へご確認ください。",
      "kind": "text",
      "translations": {
        "en": "Pub information could not be loaded. Please reload the page or contact the pub.",
        "zh-Hans": "未能加载酒吧信息。请重新加载页面或向酒吧确认。",
        "ko": "매장 정보를 불러오지 못했습니다. 페이지를 새로고침하거나 매장에 문의해 주세요.",
        "pt": "Não foi possível carregar as informações do pub. Recarregue a página ou entre em contato com o estabelecimento.",
        "fr": "Les informations du pub n’ont pas pu être chargées. Veuillez recharger la page ou contacter le pub.",
        "de": "Die Informationen zum Pub konnten nicht geladen werden. Bitte laden Sie die Seite neu oder wenden Sie sich an den Pub."
      }
    },
    "ui-78": {
      "source": "店舗情報の表示にはJavaScriptが必要です。有効にして再読み込みしてください。",
      "kind": "text",
      "translations": {
        "en": "JavaScript is required to display pub information. Please enable it and reload the page.",
        "zh-Hans": "显示酒吧信息需要 JavaScript。请启用后重新加载页面。",
        "ko": "매장 정보를 표시하려면 JavaScript가 필요합니다. 활성화한 후 페이지를 새로고침해 주세요.",
        "pt": "É necessário ativar o JavaScript para exibir as informações do pub. Ative-o e recarregue a página.",
        "fr": "JavaScript est nécessaire pour afficher les informations du pub. Activez-le, puis rechargez la page.",
        "de": "JavaScript ist erforderlich, um Informationen zum Pub anzuzeigen. Bitte aktivieren Sie es und laden Sie die Seite neu."
      }
    },
    "ui-79": {
      "source": "所在地は店舗にご確認ください",
      "kind": "text",
      "translations": {
        "en": "Please contact the pub for its address.",
        "zh-Hans": "地址请向酒吧确认。",
        "ko": "주소는 매장에 문의해 주세요.",
        "pt": "Consulte o pub para confirmar o endereço.",
        "fr": "Veuillez contacter le pub pour connaître son adresse.",
        "de": "Bitte erkundigen Sie sich beim Pub nach der Adresse."
      }
    },
    "ui-80": {
      "source": "店舗にご確認ください",
      "kind": "text",
      "translations": {
        "en": "Please contact the pub.",
        "zh-Hans": "请向酒吧确认。",
        "ko": "매장에 문의해 주세요.",
        "pt": "Consulte o pub.",
        "fr": "Veuillez vous renseigner auprès du pub.",
        "de": "Bitte erkundigen Sie sich beim Pub."
      }
    },
    "ui-81": {
      "source": "イベント詳細",
      "kind": "text",
      "translations": {
        "en": "Event details",
        "zh-Hans": "活动详情",
        "ko": "이벤트 상세 정보",
        "pt": "Detalhes do evento",
        "fr": "Détails de l’événement",
        "de": "Veranstaltungsdetails"
      }
    }
  }
};
export function extract(worker,htmlKey,jsKey){
 const line=worker.split("\n").find(s=>s.startsWith("const QA_MODULE_FILES="));if(!line)throw Error("asset manifest missing");
 const assets=JSON.parse(line.slice(line.indexOf("({")+1,-2));
 function dec(s){const alpha="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";let n=0,bits=0,bytes=[];for(const c of s){if(c==="=")break;n=(n<<6)|alpha.indexOf(c);bits+=6;if(bits>=8){bits-=8;bytes.push((n>>bits)&255)}}return decodeURIComponent(bytes.map(b=>"%"+b.toString(16).padStart(2,"0")).join(""))}
 return {html:dec(assets[htmlKey]),js:dec(assets[jsKey])};
}
export function fixedValue(catalog,mode,key,source,lang){
 if(lang==="ja")return source;
 if(mode!=="approved-only"||!["ui-76","ui-77","ui-78","ui-79","ui-80","ui-81"].includes(key)||!["en","zh-Hans","ko","pt","fr","de"].includes(lang)||!catalog||!Object.hasOwn(catalog,key))return null;
 const e=catalog[key];if(e?.source!==source||e.kind!=="text"||!e.translations||!Object.hasOwn(e.translations,lang))return null;
 const t=e.translations[lang];return typeof t==="string"&&t.trim()&&t.length<=5000?t:null;
}
export function patchAssets(html,js,approved={version:1,status:"approved-only",entries:{}}){
 const replace=(s,a,b)=>{if(s.split(a).length!==2)throw Error("anchor missing/ambiguous: "+a.slice(0,100));return s.replace(a,()=>b)};
 const sourcePartial="一部の店舗情報を読み込めませんでした。表示されない情報は店舗へご確認ください。",sourceFailure="店舗情報を読み込めませんでした。再読み込みするか、店舗へご確認ください。",sourceNoJS="店舗情報の表示にはJavaScriptが必要です。有効にして再読み込みしてください。";
 const noscript='<noscript><p class="content-noscript" lang="ja">'+sourceNoJS+'</p></noscript>';
 const escape=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
 let extra="";for(const lang of ["en","zh-Hans","ko","pt","fr","de"]){const v=fixedValue(approved?.entries,approved?.status,"ui-78",sourceNoJS,lang);if(v!==null)extra+='<p class="content-noscript" lang="'+lang+'">'+escape(v)+'</p>'}
 html=replace(html,noscript,noscript.replace("</noscript>",()=>extra+"</noscript>"));
 js=replace(js,"function staticUI(catalog,key,source,lang){",fixedValue.toString()+"\nfunction staticUI(catalog,key,source,lang){");
 js=replace(js,"e.textContent=v||(e.dataset.field==='hours'?'店舗にご確認ください':'');if(v&&d.structuredFields.includes(e.dataset.field))","e.textContent=v||(e.dataset.field==='hours'?'店舗にご確認ください':'');delete e.dataset.fixedUi;if(e.dataset.field==='address'&&d.address.ja==='所在地は店舗にご確認ください')e.dataset.fixedUi='ui-79';else if(e.dataset.field==='hours'&&!d.hours.ja)e.dataset.fixedUi='ui-80';if(v&&d.structuredFields.includes(e.dataset.field))");
 js=replace(js,"const t=dynamic?(dynamicTranslation(ja.dataset.field,source,lang,ja.dataset.structured==='1')):staticUI(uiCatalog,ja.dataset.uiKey,source,lang);","const t=ja.dataset.fixedUi?fixedValue(uiCatalog,uiMode,ja.dataset.fixedUi,source,lang):dynamic?(dynamicTranslation(ja.dataset.field,source,lang,ja.dataset.structured==='1')):staticUI(uiCatalog,ja.dataset.uiKey,source,lang);");
 js=replace(js," const note=$('#translation-note');",` for(const [selector,key,source] of [['#content-partial','ui-76',${JSON.stringify(sourcePartial)}],['#content-failure','ui-77',${JSON.stringify(sourceFailure)}]]){const node=$(selector);if(node){const t=fixedValue(uiCatalog,uiMode,key,source,lang);node.textContent=t??source;node.lang=t===null?'ja':lang;if(t===null&&!node.hidden&&lang!=='ja')incomplete=true;}}\n const note=$('#translation-note');`);
 js=replace(js,"const labels=uiLabels[lang];const nav=","const labels=uiLabels[lang];const associated=$('label[for=\"language\"]');if(associated){associated.textContent=labels[1];associated.lang=lang;}const nav=");
 js=replace(js,'if(e.url)a.append(link(e.url,"イベント詳細"));','if(e.url){const detail=link(e.url,"イベント詳細");detail.firstElementChild.dataset.fixedUi="ui-81";a.append(detail);}');
 js=replace(js,"delete e.dataset.structured;e.textContent=e.dataset.field==='address'?'所在地は店舗にご確認ください':e.dataset.field==='hours'?'店舗にご確認ください':'';","delete e.dataset.structured;delete e.dataset.fixedUi;e.textContent=e.dataset.field==='address'?'所在地は店舗にご確認ください':e.dataset.field==='hours'?'店舗にご確認ください':'';if(e.dataset.field==='address')e.dataset.fixedUi='ui-79';else if(e.dataset.field==='hours')e.dataset.fixedUi='ui-80';");
 js=replace(js,"renderLanguage(activeLanguage);setContentStatus(d.warnings.length?'partial':'loaded');","setContentStatus(d.warnings.length?'partial':'loaded');renderLanguage(activeLanguage);");
 return {html,js};
}
export function runTests(html,js,extension){
 const outcomes=[];const test=(name,condition)=>{outcomes.push({name,pass:!!condition});if(!condition)throw Error("FAIL "+name)};
 const langs=["ja","en","zh-Hans","ko","pt","fr","de"];
 const catalog={};for(const [k,e] of Object.entries(extension.entries))catalog[k]={source:e.source,kind:"text",translations:Object.fromEntries(langs.slice(1).map(l=>[l,"TEST "+k+" "+l]))};
 const approved={version:1,status:"approved-only",entries:catalog};
 const empty=patchAssets(html,js),synthetic=patchAssets(html,js,approved);
 test("original JavaScript parses",typeof new Function(js)==="function");
 test("patched JavaScript parses",typeof new Function(empty.js)==="function");
 test("empty approvals leave noscript unchanged",empty.html===html);
 test("synthetic approved noscript all seven locales",langs.every(l=>synthetic.html.includes('class="content-noscript" lang="'+l+'"')));
 test("preview candidate cannot populate noscript",patchAssets(html,js,extension).html===html);
 test("noscript preserves private robots tag",synthetic.html.includes("noindex,nofollow,noarchive"));
 test("noscript escapes markup",patchAssets(html,js,{status:"approved-only",entries:{"ui-78":{source:extension.entries["ui-78"].source,kind:"text",translations:{en:"<img src=x onerror=alert(1)> &"}}}}).html.includes("&lt;img src=x onerror=alert(1)&gt; &amp;"));
 test("no candidate translation baked into JS or HTML",Object.values(extension.entries).every(e=>Object.values(e.translations).every(v=>!empty.js.includes(v)||js.includes(v))&&Object.values(e.translations).every(v=>!empty.html.includes(v)||html.includes(v))));
 for(const [k,e] of Object.entries(extension.entries)){
  for(const lang of langs.slice(1)){
   test(k+" "+lang+" exact approved",fixedValue(catalog,"approved-only",k,e.source,lang)==="TEST "+k+" "+lang);
   test(k+" "+lang+" candidate denied",fixedValue(extension.entries,"preview-candidate",k,e.source,lang)===null);
   test(k+" "+lang+" missing denied",fixedValue({},"approved-only",k,e.source,lang)===null);
   test(k+" "+lang+" stale denied",fixedValue(catalog,"approved-only",k,e.source+"!",lang)===null);
  }
  test(k+" Japanese",fixedValue({},"unavailable",k,e.source,"ja")===e.source);
 }
 test("prototype key denied",fixedValue(catalog,"approved-only","__proto__","x","en")===null);
 test("inherited catalog entry denied",fixedValue(Object.create(catalog),"approved-only","ui-76",catalog["ui-76"].source,"en")===null);
 test("inherited language denied",fixedValue({"ui-76":{source:catalog["ui-76"].source,kind:"text",translations:Object.create({en:"bad"})}},"approved-only","ui-76",catalog["ui-76"].source,"en")===null);
 test("wrong kind denied",fixedValue({"ui-76":{...catalog["ui-76"],kind:"hero"}},"approved-only","ui-76",catalog["ui-76"].source,"en")===null);
 test("blank denied",fixedValue({"ui-76":{...catalog["ui-76"],translations:{en:" "}}},"approved-only","ui-76",catalog["ui-76"].source,"en")===null);
 test("non-string denied",fixedValue({"ui-76":{...catalog["ui-76"],translations:{en:["bad"]}}},"approved-only","ui-76",catalog["ui-76"].source,"en")===null);
 test("oversize denied",fixedValue({"ui-76":{...catalog["ui-76"],translations:{en:"x".repeat(5001)}}},"approved-only","ui-76",catalog["ui-76"].source,"en")===null);
 test("unknown locale denied",fixedValue(catalog,"approved-only","ui-76",catalog["ui-76"].source,"xx")===null);
 let caught=false;try{patchAssets(html,js.replace("function staticUI(","function staticUIChanged("))}catch{caught=true}test("source drift fails closed",caught);
 // Execute actual patched renderer against small DOM double, no browser/network.
 function element(tag,txt=""){
  return {tagName:tag,textContent:txt,lang:"",hidden:false,dataset:{},attributes:{},children:[],classList:{remove(){},add(){}},setAttribute(k,v){this.attributes[k]=v},removeAttribute(k){delete this.attributes[k];if(k==="href")delete this.href},hasAttribute(k){return k==="data-field"&&Object.hasOwn(this.dataset,"field")},append(...n){this.children.push(...n);for(const x of n)x.parentElement=this},replaceChildren(...n){this.children=[];this.append(...n)},remove(){this.removed=true},closest(){return null},after(n){this.generated=n;n.parentElement=this.parentElement},get firstElementChild(){return this.children[0]}};
 }
 const nodes={};for(const sel of ["#content-partial","#content-failure","#translation-note","nav.links","#language",'label[for="language"]',".asset-slots","#phone-value","#map-link","#hours-note","#overnight-note","#holiday-row","#notices","#events","#events-nav","#external-links","#special-hours","#visit-review-note","#event-list","#external-list","#special-hours-list"])nodes[sel]=element("div");
 const pairs=[];function pair(field,source,mark){const ja=element("span",source),en=element("span","old en"),parent=element("div");ja.dataset.lang="ja";en.dataset.lang="en";if(field){ja.dataset.field=field;en.dataset.field=field}if(mark)ja.dataset.fixedUi=mark;parent.append(ja,en);ja.nextElementSibling=en;pairs.push({ja,en});return {ja,en}}
 const address=pair("address",extension.entries["ui-79"].source,"ui-79"),hours=pair("hours",extension.entries["ui-80"].source,"ui-80"),event=pair(null,extension.entries["ui-81"].source,"ui-81"),owner=pair(null,"実際の店舗データ");owner.ja.dataset.dynamic="1";const old=pair(null,"既存UI");old.ja.dataset.uiKey="ui-00";
 const doc={documentElement:{lang:"ja",dataset:{}},querySelector:s=>nodes[s]??null,querySelectorAll:s=>s==='span[data-lang="ja"]'?pairs.map(p=>p.ja):s==='[data-field]'?pairs.filter(p=>p.ja.dataset.field).flatMap(p=>[p.ja,p.en]):s==='[data-generated-locale]'?pairs.flatMap(p=>p.en.generated?[p.en.generated]:[]):nodes[s]?[nodes[s]]:[],createElement:tag=>element(tag),createTextNode:t=>element("#text",t)};
 const storage={getItem:()=>null,setItem(){}};nodes["#language"].addEventListener=()=>{};
 const instrumented=empty.js.replace("(()=>{","return (()=>{").replace("start();})();","return {renderLanguage,clearFailedContent,apply,renderExtras,setContentStatus,setCatalog:(c,m,d={})=>{uiCatalog=c;uiMode=m;translationCatalog=d;}};})();");
 test("test instrumentation attached",instrumented.includes("return {renderLanguage,clearFailedContent"));
 const api=new Function("document","localStorage",instrumented)(doc,storage);
 const merged={...catalog,"ui-00":{source:"既存UI",kind:"text",translations:{en:"Existing UI"}}};const dynamic={"実際の店舗データ":{en:"Owner data"},"イベント詳細":{en:"DYNAMIC SHOULD NOT WIN"}};
 api.setCatalog(merged,"approved-only",dynamic);api.setContentStatus("partial");
 for(const lang of langs){
  api.renderLanguage(lang);
  test("renderer "+lang+" document locale",doc.documentElement.lang===lang);
  test("renderer "+lang+" partial text",nodes["#content-partial"].textContent===(lang==="ja"?extension.entries["ui-76"].source:"TEST ui-76 "+lang)&&nodes["#content-partial"].lang===lang&&!nodes["#content-partial"].hidden);
  test("renderer "+lang+" accessibility label",nodes['label[for="language"]'].textContent===nodes["#language"].attributes["aria-label"]&&nodes['label[for="language"]'].lang===lang);
  if(lang!=="ja"){const dest=p=>lang==="en"?p.en:p.en.generated;test("renderer "+lang+" fixed address",dest(address).textContent==="TEST ui-79 "+lang);test("renderer "+lang+" fixed hours",dest(hours).textContent==="TEST ui-80 "+lang);test("renderer "+lang+" event detail",dest(event).textContent==="TEST ui-81 "+lang)}
 }
 api.renderLanguage("en");test("existing static translation preserved",old.en.textContent==="Existing UI");test("owner dynamic translation preserved",owner.en.textContent==="Owner data");
 api.setCatalog(extension.entries,"preview-candidate",dynamic);api.renderLanguage("en");test("actual renderer denies fixed candidate",event.en.textContent===extension.entries["ui-81"].source&&event.en.lang==="ja");test("actual renderer status Japanese fallback",nodes["#content-partial"].lang==="ja"&&nodes["#content-partial"].textContent===extension.entries["ui-76"].source);
 api.setCatalog({},"approved-only",dynamic);api.renderLanguage("en");test("actual renderer does not use dynamic dictionary for fixed event label",event.en.textContent===extension.entries["ui-81"].source);
 nodes["#map-link"].href="https://example.test/stale";api.clearFailedContent();api.setContentStatus("fallback");api.setCatalog(merged,"approved-only",dynamic);api.renderLanguage("de");
 test("failure clears stale map",nodes["#map-link"].hidden&&!nodes["#map-link"].href);test("failure restores fixed provenance",address.ja.dataset.fixedUi==="ui-79"&&hours.ja.dataset.fixedUi==="ui-80");test("failure translated",nodes["#content-failure"].textContent==="TEST ui-77 de"&&!nodes["#content-failure"].hidden&&nodes["#content-partial"].hidden);
 api.renderLanguage("ja");test("Japanese return resets status",nodes["#content-failure"].textContent===extension.entries["ui-77"].source&&nodes["#content-failure"].lang==="ja");
 api.setContentStatus("loaded");test("loaded hides both statuses",nodes["#content-failure"].hidden&&nodes["#content-partial"].hidden);
 return outcomes;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [workerFile,outDir]=process.argv.slice(2);if(!workerFile||!outDir)throw Error('Usage: node f09-localization-candidate.mjs PINNED_WORKER NEW_OUTPUT_DIR');
 const {html,js}=extract(readFileSync(workerFile,'utf8'),receipt.source.htmlAsset,receipt.source.jsAsset);
 for(const [v,p] of [[html,receipt.source.htmlAsset],[js,receipt.source.jsAsset]])if(createHash('sha256').update(v,'utf8').digest('hex')!==p.split('/')[2])throw Error('asset SHA256 mismatch '+p);
 const results=runTests(html,js,candidateExtension),out=patchAssets(html,js);mkdirSync(outDir,{recursive:false});
 for(const [name,content] of [['index.html',out.html],['content.js',out.js],['ui-extension-candidate.json',JSON.stringify(candidateExtension,null,2)+'\n'],['test-results.json',JSON.stringify({results,pass:results.filter(x=>x.pass).length,total:results.length},null,2)+'\n']])writeFileSync(resolve(outDir,name),content,{flag:'wx'});
 console.log(JSON.stringify({pass:results.length,total:results.length,output:outDir,approved:0}));
}
