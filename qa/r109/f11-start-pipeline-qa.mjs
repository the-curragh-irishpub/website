// R109-F11 offline pipeline test, candidate only; no external network.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {receipt as f09,candidateExtension,extract,patchAssets} from './f09-localization-candidate.mjs';
export const receipt={
  "version": "R109-F11",
  "date": "2026-12-15",
  "parent": "25681785a1484a922eeed470c253ae34a4519d5a",
  "decision": "PARTIAL PASS; full JavaScript start/loadContent/apply pipeline against minimal DOM and fetch doubles; full canonical Chromium and network HOLD",
  "source": {
    "f09Blob": "fcd976b569b86e3663a662f9578f10da968a2b97",
    "f10Blob": "fca4cb23837ca0c2eaf3636c9a3534ced183eaad",
    "originalCandidateBlob": "8f292efacd1be7a5ef216ce13ac4462a3635f951",
    "workerBlob": "bf98e5860b37367d6f235acacc5bebf8759f4cc8",
    "workerRef": "c2b78899f3baf0ad1dd830e37afa1c4564071603",
    "workerSHA256": "3e6825acab6c9fa5e829990f7d6735831c217112bf8d4d637529c9961765d362",
    "htmlSHA256": "5664e30bfd5138a849040c2cad97b2e172f8652ef326e8b8479816b0057faaeb",
    "jsSHA256": "a43261222e9dec4fd0e8f2bc86100af866bd901d0e21ea4da1c9f6a953843042",
    "patchedJsSHA256": "6a861d898fc970db68a632228d62826a402d97be864b151553eaf0f15ef941f0",
    "hashScope": "F10 hash results reused for unchanged source; this run verified Git blob pins. CLI below recomputes asset hashes before executing."
  },
  "tests": {
    "pass": 169,
    "total": 169,
    "cases": 23,
    "results": [
      {
        "name": "normal state",
        "pass": true
      },
      {
        "name": "normal 15 endpoints",
        "pass": true
      },
      {
        "name": "normal exclusive status",
        "pass": true
      },
      {
        "name": "normal map safety",
        "pass": true
      },
      {
        "name": "normal fixed fallback provenance",
        "pass": true
      },
      {
        "name": "base reject state",
        "pass": true
      },
      {
        "name": "base reject 15 endpoints",
        "pass": true
      },
      {
        "name": "base reject exclusive status",
        "pass": true
      },
      {
        "name": "base reject map safety",
        "pass": true
      },
      {
        "name": "base reject fixed fallback provenance",
        "pass": true
      },
      {
        "name": "base reject phone cleared",
        "pass": true
      },
      {
        "name": "base reject status language",
        "pass": true
      },
      {
        "name": "base reject exact status text",
        "pass": true
      },
      {
        "name": "bad base JSON state",
        "pass": true
      },
      {
        "name": "bad base JSON 15 endpoints",
        "pass": true
      },
      {
        "name": "bad base JSON exclusive status",
        "pass": true
      },
      {
        "name": "bad base JSON map safety",
        "pass": true
      },
      {
        "name": "bad base JSON fixed fallback provenance",
        "pass": true
      },
      {
        "name": "bad base JSON phone cleared",
        "pass": true
      },
      {
        "name": "bad base JSON status language",
        "pass": true
      },
      {
        "name": "bad base JSON exact status text",
        "pass": true
      },
      {
        "name": "oversize base state",
        "pass": true
      },
      {
        "name": "oversize base 15 endpoints",
        "pass": true
      },
      {
        "name": "oversize base exclusive status",
        "pass": true
      },
      {
        "name": "oversize base map safety",
        "pass": true
      },
      {
        "name": "oversize base fixed fallback provenance",
        "pass": true
      },
      {
        "name": "oversize base phone cleared",
        "pass": true
      },
      {
        "name": "oversize base status language",
        "pass": true
      },
      {
        "name": "oversize base exact status text",
        "pass": true
      },
      {
        "name": "preview denied state",
        "pass": true
      },
      {
        "name": "preview denied 15 endpoints",
        "pass": true
      },
      {
        "name": "preview denied exclusive status",
        "pass": true
      },
      {
        "name": "preview denied map safety",
        "pass": true
      },
      {
        "name": "preview denied fixed fallback provenance",
        "pass": true
      },
      {
        "name": "preview denied status language",
        "pass": true
      },
      {
        "name": "preview denied exact status text",
        "pass": true
      },
      {
        "name": "missing address state",
        "pass": true
      },
      {
        "name": "missing address 15 endpoints",
        "pass": true
      },
      {
        "name": "missing address exclusive status",
        "pass": true
      },
      {
        "name": "missing address map safety",
        "pass": true
      },
      {
        "name": "missing address fixed fallback provenance",
        "pass": true
      },
      {
        "name": "missing address status language",
        "pass": true
      },
      {
        "name": "missing address exact status text",
        "pass": true
      },
      {
        "name": "empty approvals state",
        "pass": true
      },
      {
        "name": "empty approvals 15 endpoints",
        "pass": true
      },
      {
        "name": "empty approvals exclusive status",
        "pass": true
      },
      {
        "name": "empty approvals map safety",
        "pass": true
      },
      {
        "name": "empty approvals fixed fallback provenance",
        "pass": true
      },
      {
        "name": "empty approvals status language",
        "pass": true
      },
      {
        "name": "empty approvals exact status text",
        "pass": true
      },
      {
        "name": "bad dynamic catalog state",
        "pass": true
      },
      {
        "name": "bad dynamic catalog 15 endpoints",
        "pass": true
      },
      {
        "name": "bad dynamic catalog exclusive status",
        "pass": true
      },
      {
        "name": "bad dynamic catalog map safety",
        "pass": true
      },
      {
        "name": "bad dynamic catalog fixed fallback provenance",
        "pass": true
      },
      {
        "name": "bad dynamic catalog status language",
        "pass": true
      },
      {
        "name": "bad dynamic catalog exact status text",
        "pass": true
      },
      {
        "name": "bad UI catalog state",
        "pass": true
      },
      {
        "name": "bad UI catalog 15 endpoints",
        "pass": true
      },
      {
        "name": "bad UI catalog exclusive status",
        "pass": true
      },
      {
        "name": "bad UI catalog map safety",
        "pass": true
      },
      {
        "name": "bad UI catalog fixed fallback provenance",
        "pass": true
      },
      {
        "name": "bad UI catalog status language",
        "pass": true
      },
      {
        "name": "bad UI catalog exact status text",
        "pass": true
      },
      {
        "name": "partial ja state",
        "pass": true
      },
      {
        "name": "partial ja 15 endpoints",
        "pass": true
      },
      {
        "name": "partial ja exclusive status",
        "pass": true
      },
      {
        "name": "partial ja map safety",
        "pass": true
      },
      {
        "name": "partial ja fixed fallback provenance",
        "pass": true
      },
      {
        "name": "partial ja status language",
        "pass": true
      },
      {
        "name": "partial ja exact status text",
        "pass": true
      },
      {
        "name": "failure ja state",
        "pass": true
      },
      {
        "name": "failure ja 15 endpoints",
        "pass": true
      },
      {
        "name": "failure ja exclusive status",
        "pass": true
      },
      {
        "name": "failure ja map safety",
        "pass": true
      },
      {
        "name": "failure ja fixed fallback provenance",
        "pass": true
      },
      {
        "name": "failure ja phone cleared",
        "pass": true
      },
      {
        "name": "failure ja status language",
        "pass": true
      },
      {
        "name": "failure ja exact status text",
        "pass": true
      },
      {
        "name": "partial en state",
        "pass": true
      },
      {
        "name": "partial en 15 endpoints",
        "pass": true
      },
      {
        "name": "partial en exclusive status",
        "pass": true
      },
      {
        "name": "partial en map safety",
        "pass": true
      },
      {
        "name": "partial en fixed fallback provenance",
        "pass": true
      },
      {
        "name": "partial en status language",
        "pass": true
      },
      {
        "name": "partial en exact status text",
        "pass": true
      },
      {
        "name": "failure en state",
        "pass": true
      },
      {
        "name": "failure en 15 endpoints",
        "pass": true
      },
      {
        "name": "failure en exclusive status",
        "pass": true
      },
      {
        "name": "failure en map safety",
        "pass": true
      },
      {
        "name": "failure en fixed fallback provenance",
        "pass": true
      },
      {
        "name": "failure en phone cleared",
        "pass": true
      },
      {
        "name": "failure en status language",
        "pass": true
      },
      {
        "name": "failure en exact status text",
        "pass": true
      },
      {
        "name": "partial zh-Hans state",
        "pass": true
      },
      {
        "name": "partial zh-Hans 15 endpoints",
        "pass": true
      },
      {
        "name": "partial zh-Hans exclusive status",
        "pass": true
      },
      {
        "name": "partial zh-Hans map safety",
        "pass": true
      },
      {
        "name": "partial zh-Hans fixed fallback provenance",
        "pass": true
      },
      {
        "name": "partial zh-Hans status language",
        "pass": true
      },
      {
        "name": "partial zh-Hans exact status text",
        "pass": true
      },
      {
        "name": "failure zh-Hans state",
        "pass": true
      },
      {
        "name": "failure zh-Hans 15 endpoints",
        "pass": true
      },
      {
        "name": "failure zh-Hans exclusive status",
        "pass": true
      },
      {
        "name": "failure zh-Hans map safety",
        "pass": true
      },
      {
        "name": "failure zh-Hans fixed fallback provenance",
        "pass": true
      },
      {
        "name": "failure zh-Hans phone cleared",
        "pass": true
      },
      {
        "name": "failure zh-Hans status language",
        "pass": true
      },
      {
        "name": "failure zh-Hans exact status text",
        "pass": true
      },
      {
        "name": "partial ko state",
        "pass": true
      },
      {
        "name": "partial ko 15 endpoints",
        "pass": true
      },
      {
        "name": "partial ko exclusive status",
        "pass": true
      },
      {
        "name": "partial ko map safety",
        "pass": true
      },
      {
        "name": "partial ko fixed fallback provenance",
        "pass": true
      },
      {
        "name": "partial ko status language",
        "pass": true
      },
      {
        "name": "partial ko exact status text",
        "pass": true
      },
      {
        "name": "failure ko state",
        "pass": true
      },
      {
        "name": "failure ko 15 endpoints",
        "pass": true
      },
      {
        "name": "failure ko exclusive status",
        "pass": true
      },
      {
        "name": "failure ko map safety",
        "pass": true
      },
      {
        "name": "failure ko fixed fallback provenance",
        "pass": true
      },
      {
        "name": "failure ko phone cleared",
        "pass": true
      },
      {
        "name": "failure ko status language",
        "pass": true
      },
      {
        "name": "failure ko exact status text",
        "pass": true
      },
      {
        "name": "partial pt state",
        "pass": true
      },
      {
        "name": "partial pt 15 endpoints",
        "pass": true
      },
      {
        "name": "partial pt exclusive status",
        "pass": true
      },
      {
        "name": "partial pt map safety",
        "pass": true
      },
      {
        "name": "partial pt fixed fallback provenance",
        "pass": true
      },
      {
        "name": "partial pt status language",
        "pass": true
      },
      {
        "name": "partial pt exact status text",
        "pass": true
      },
      {
        "name": "failure pt state",
        "pass": true
      },
      {
        "name": "failure pt 15 endpoints",
        "pass": true
      },
      {
        "name": "failure pt exclusive status",
        "pass": true
      },
      {
        "name": "failure pt map safety",
        "pass": true
      },
      {
        "name": "failure pt fixed fallback provenance",
        "pass": true
      },
      {
        "name": "failure pt phone cleared",
        "pass": true
      },
      {
        "name": "failure pt status language",
        "pass": true
      },
      {
        "name": "failure pt exact status text",
        "pass": true
      },
      {
        "name": "partial fr state",
        "pass": true
      },
      {
        "name": "partial fr 15 endpoints",
        "pass": true
      },
      {
        "name": "partial fr exclusive status",
        "pass": true
      },
      {
        "name": "partial fr map safety",
        "pass": true
      },
      {
        "name": "partial fr fixed fallback provenance",
        "pass": true
      },
      {
        "name": "partial fr status language",
        "pass": true
      },
      {
        "name": "partial fr exact status text",
        "pass": true
      },
      {
        "name": "failure fr state",
        "pass": true
      },
      {
        "name": "failure fr 15 endpoints",
        "pass": true
      },
      {
        "name": "failure fr exclusive status",
        "pass": true
      },
      {
        "name": "failure fr map safety",
        "pass": true
      },
      {
        "name": "failure fr fixed fallback provenance",
        "pass": true
      },
      {
        "name": "failure fr phone cleared",
        "pass": true
      },
      {
        "name": "failure fr status language",
        "pass": true
      },
      {
        "name": "failure fr exact status text",
        "pass": true
      },
      {
        "name": "partial de state",
        "pass": true
      },
      {
        "name": "partial de 15 endpoints",
        "pass": true
      },
      {
        "name": "partial de exclusive status",
        "pass": true
      },
      {
        "name": "partial de map safety",
        "pass": true
      },
      {
        "name": "partial de fixed fallback provenance",
        "pass": true
      },
      {
        "name": "partial de status language",
        "pass": true
      },
      {
        "name": "partial de exact status text",
        "pass": true
      },
      {
        "name": "failure de state",
        "pass": true
      },
      {
        "name": "failure de 15 endpoints",
        "pass": true
      },
      {
        "name": "failure de exclusive status",
        "pass": true
      },
      {
        "name": "failure de map safety",
        "pass": true
      },
      {
        "name": "failure de fixed fallback provenance",
        "pass": true
      },
      {
        "name": "failure de phone cleared",
        "pass": true
      },
      {
        "name": "failure de status language",
        "pass": true
      },
      {
        "name": "failure de exact status text",
        "pass": true
      }
    ],
    "caseDetails": [
      {
        "name": "normal",
        "status": "loaded",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": false,
        "mapHref": "https://www.google.com/maps/search/?api=1&query=%E6%9E%B6%E7%A9%BAQA%E4%BD%8F%E6%89%80",
        "phone": "000-0000-0000",
        "partial": "Some pub information could not be loaded. Please contact the pub for any missing details.",
        "partialLang": "en",
        "failure": "Pub information could not be loaded. Please reload the page or contact the pub.",
        "failureLang": "en",
        "failureHidden": true,
        "partialHidden": true,
        "fields": [
          {
            "field": "address",
            "fixed": null,
            "value": "架空QA住所"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": []
      },
      {
        "name": "base reject",
        "status": "fallback",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": true,
        "mapHref": null,
        "phone": "—",
        "partial": "Some pub information could not be loaded. Please contact the pub for any missing details.",
        "partialLang": "en",
        "failure": "Pub information could not be loaded. Please reload the page or contact the pub.",
        "failureLang": "en",
        "failureHidden": false,
        "partialHidden": true,
        "fields": [
          {
            "field": "address",
            "fixed": "ui-79",
            "value": "所在地は店舗にご確認ください"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": [
          "R64 multilingual content unavailable fixture rejection"
        ]
      },
      {
        "name": "bad base JSON",
        "status": "fallback",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": true,
        "mapHref": null,
        "phone": "—",
        "partial": "Some pub information could not be loaded. Please contact the pub for any missing details.",
        "partialLang": "en",
        "failure": "Pub information could not be loaded. Please reload the page or contact the pub.",
        "failureLang": "en",
        "failureHidden": false,
        "partialHidden": true,
        "fields": [
          {
            "field": "address",
            "fixed": "ui-79",
            "value": "所在地は店舗にご確認ください"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": [
          "R64 multilingual content unavailable Expected property name or '}' in JSON at position 1 (line 1 column 2)"
        ]
      },
      {
        "name": "oversize base",
        "status": "fallback",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": true,
        "mapHref": null,
        "phone": "—",
        "partial": "Some pub information could not be loaded. Please contact the pub for any missing details.",
        "partialLang": "en",
        "failure": "Pub information could not be loaded. Please reload the page or contact the pub.",
        "failureLang": "en",
        "failureHidden": false,
        "partialHidden": true,
        "fields": [
          {
            "field": "address",
            "fixed": "ui-79",
            "value": "所在地は店舗にご確認ください"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": [
          "R64 multilingual content unavailable response too large"
        ]
      },
      {
        "name": "preview denied",
        "status": "partial",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": false,
        "mapHref": "https://www.google.com/maps/search/?api=1&query=%E6%9E%B6%E7%A9%BAQA%E4%BD%8F%E6%89%80",
        "phone": "000-0000-0000",
        "partial": "一部の店舗情報を読み込めませんでした。表示されない情報は店舗へご確認ください。",
        "partialLang": "ja",
        "failure": "店舗情報を読み込めませんでした。再読み込みするか、店舗へご確認ください。",
        "failureLang": "ja",
        "failureHidden": true,
        "partialHidden": false,
        "fields": [
          {
            "field": "address",
            "fixed": null,
            "value": "架空QA住所"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": [
          "Content fields need review data/news.json"
        ]
      },
      {
        "name": "missing address",
        "status": "partial",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": true,
        "mapHref": null,
        "phone": "000-0000-0000",
        "partial": "Some pub information could not be loaded. Please contact the pub for any missing details.",
        "partialLang": "en",
        "failure": "Pub information could not be loaded. Please reload the page or contact the pub.",
        "failureLang": "en",
        "failureHidden": true,
        "partialHidden": false,
        "fields": [
          {
            "field": "address",
            "fixed": "ui-79",
            "value": "所在地は店舗にご確認ください"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": [
          "Content fields need review address"
        ]
      },
      {
        "name": "empty approvals",
        "status": "partial",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": false,
        "mapHref": "https://www.google.com/maps/search/?api=1&query=%E6%9E%B6%E7%A9%BAQA%E4%BD%8F%E6%89%80",
        "phone": "000-0000-0000",
        "partial": "一部の店舗情報を読み込めませんでした。表示されない情報は店舗へご確認ください。",
        "partialLang": "ja",
        "failure": "店舗情報を読み込めませんでした。再読み込みするか、店舗へご確認ください。",
        "failureLang": "ja",
        "failureHidden": true,
        "partialHidden": false,
        "fields": [
          {
            "field": "address",
            "fixed": null,
            "value": "架空QA住所"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": [
          "Content fields need review data/news.json"
        ]
      },
      {
        "name": "bad dynamic catalog",
        "status": "partial",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": false,
        "mapHref": "https://www.google.com/maps/search/?api=1&query=%E6%9E%B6%E7%A9%BAQA%E4%BD%8F%E6%89%80",
        "phone": "000-0000-0000",
        "partial": "Some pub information could not be loaded. Please contact the pub for any missing details.",
        "partialLang": "en",
        "failure": "Pub information could not be loaded. Please reload the page or contact the pub.",
        "failureLang": "en",
        "failureHidden": true,
        "partialHidden": false,
        "fields": [
          {
            "field": "address",
            "fixed": null,
            "value": "架空QA住所"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": [
          "Approved translation catalog unavailable Expected property name or '}' in JSON at position 1 (line 1 column 2)",
          "Content fields need review translation catalog"
        ]
      },
      {
        "name": "bad UI catalog",
        "status": "partial",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": false,
        "mapHref": "https://www.google.com/maps/search/?api=1&query=%E6%9E%B6%E7%A9%BAQA%E4%BD%8F%E6%89%80",
        "phone": "000-0000-0000",
        "partial": "一部の店舗情報を読み込めませんでした。表示されない情報は店舗へご確認ください。",
        "partialLang": "ja",
        "failure": "店舗情報を読み込めませんでした。再読み込みするか、店舗へご確認ください。",
        "failureLang": "ja",
        "failureHidden": true,
        "partialHidden": false,
        "fields": [
          {
            "field": "address",
            "fixed": null,
            "value": "架空QA住所"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": [
          "Static UI candidate unavailable Expected property name or '}' in JSON at position 1 (line 1 column 2)",
          "Content fields need review static UI catalog"
        ]
      },
      {
        "name": "partial ja",
        "status": "partial",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": false,
        "mapHref": "https://www.google.com/maps/search/?api=1&query=%E6%9E%B6%E7%A9%BAQA%E4%BD%8F%E6%89%80",
        "phone": "000-0000-0000",
        "partial": "一部の店舗情報を読み込めませんでした。表示されない情報は店舗へご確認ください。",
        "partialLang": "ja",
        "failure": "店舗情報を読み込めませんでした。再読み込みするか、店舗へご確認ください。",
        "failureLang": "ja",
        "failureHidden": true,
        "partialHidden": false,
        "fields": [
          {
            "field": "address",
            "fixed": null,
            "value": "架空QA住所"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": [
          "Content fields need review data/news.json"
        ]
      },
      {
        "name": "failure ja",
        "status": "fallback",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": true,
        "mapHref": null,
        "phone": "—",
        "partial": "一部の店舗情報を読み込めませんでした。表示されない情報は店舗へご確認ください。",
        "partialLang": "ja",
        "failure": "店舗情報を読み込めませんでした。再読み込みするか、店舗へご確認ください。",
        "failureLang": "ja",
        "failureHidden": false,
        "partialHidden": true,
        "fields": [
          {
            "field": "address",
            "fixed": "ui-79",
            "value": "所在地は店舗にご確認ください"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": [
          "R64 multilingual content unavailable HTTP 503"
        ]
      },
      {
        "name": "partial en",
        "status": "partial",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": false,
        "mapHref": "https://www.google.com/maps/search/?api=1&query=%E6%9E%B6%E7%A9%BAQA%E4%BD%8F%E6%89%80",
        "phone": "000-0000-0000",
        "partial": "Some pub information could not be loaded. Please contact the pub for any missing details.",
        "partialLang": "en",
        "failure": "Pub information could not be loaded. Please reload the page or contact the pub.",
        "failureLang": "en",
        "failureHidden": true,
        "partialHidden": false,
        "fields": [
          {
            "field": "address",
            "fixed": null,
            "value": "架空QA住所"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": [
          "Content fields need review data/news.json"
        ]
      },
      {
        "name": "failure en",
        "status": "fallback",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": true,
        "mapHref": null,
        "phone": "—",
        "partial": "Some pub information could not be loaded. Please contact the pub for any missing details.",
        "partialLang": "en",
        "failure": "Pub information could not be loaded. Please reload the page or contact the pub.",
        "failureLang": "en",
        "failureHidden": false,
        "partialHidden": true,
        "fields": [
          {
            "field": "address",
            "fixed": "ui-79",
            "value": "所在地は店舗にご確認ください"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": [
          "R64 multilingual content unavailable HTTP 503"
        ]
      },
      {
        "name": "partial zh-Hans",
        "status": "partial",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": false,
        "mapHref": "https://www.google.com/maps/search/?api=1&query=%E6%9E%B6%E7%A9%BAQA%E4%BD%8F%E6%89%80",
        "phone": "000-0000-0000",
        "partial": "部分酒吧信息未能加载。未显示的信息请向酒吧确认。",
        "partialLang": "zh-Hans",
        "failure": "未能加载酒吧信息。请重新加载页面或向酒吧确认。",
        "failureLang": "zh-Hans",
        "failureHidden": true,
        "partialHidden": false,
        "fields": [
          {
            "field": "address",
            "fixed": null,
            "value": "架空QA住所"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": [
          "Content fields need review data/news.json"
        ]
      },
      {
        "name": "failure zh-Hans",
        "status": "fallback",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": true,
        "mapHref": null,
        "phone": "—",
        "partial": "部分酒吧信息未能加载。未显示的信息请向酒吧确认。",
        "partialLang": "zh-Hans",
        "failure": "未能加载酒吧信息。请重新加载页面或向酒吧确认。",
        "failureLang": "zh-Hans",
        "failureHidden": false,
        "partialHidden": true,
        "fields": [
          {
            "field": "address",
            "fixed": "ui-79",
            "value": "所在地は店舗にご確認ください"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": [
          "R64 multilingual content unavailable HTTP 503"
        ]
      },
      {
        "name": "partial ko",
        "status": "partial",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": false,
        "mapHref": "https://www.google.com/maps/search/?api=1&query=%E6%9E%B6%E7%A9%BAQA%E4%BD%8F%E6%89%80",
        "phone": "000-0000-0000",
        "partial": "일부 매장 정보를 불러오지 못했습니다. 표시되지 않는 정보는 매장에 문의해 주세요.",
        "partialLang": "ko",
        "failure": "매장 정보를 불러오지 못했습니다. 페이지를 새로고침하거나 매장에 문의해 주세요.",
        "failureLang": "ko",
        "failureHidden": true,
        "partialHidden": false,
        "fields": [
          {
            "field": "address",
            "fixed": null,
            "value": "架空QA住所"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": [
          "Content fields need review data/news.json"
        ]
      },
      {
        "name": "failure ko",
        "status": "fallback",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": true,
        "mapHref": null,
        "phone": "—",
        "partial": "일부 매장 정보를 불러오지 못했습니다. 표시되지 않는 정보는 매장에 문의해 주세요.",
        "partialLang": "ko",
        "failure": "매장 정보를 불러오지 못했습니다. 페이지를 새로고침하거나 매장에 문의해 주세요.",
        "failureLang": "ko",
        "failureHidden": false,
        "partialHidden": true,
        "fields": [
          {
            "field": "address",
            "fixed": "ui-79",
            "value": "所在地は店舗にご確認ください"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": [
          "R64 multilingual content unavailable HTTP 503"
        ]
      },
      {
        "name": "partial pt",
        "status": "partial",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": false,
        "mapHref": "https://www.google.com/maps/search/?api=1&query=%E6%9E%B6%E7%A9%BAQA%E4%BD%8F%E6%89%80",
        "phone": "000-0000-0000",
        "partial": "Não foi possível carregar algumas informações do pub. Consulte o estabelecimento sobre os detalhes que não aparecem.",
        "partialLang": "pt",
        "failure": "Não foi possível carregar as informações do pub. Recarregue a página ou entre em contato com o estabelecimento.",
        "failureLang": "pt",
        "failureHidden": true,
        "partialHidden": false,
        "fields": [
          {
            "field": "address",
            "fixed": null,
            "value": "架空QA住所"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": [
          "Content fields need review data/news.json"
        ]
      },
      {
        "name": "failure pt",
        "status": "fallback",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": true,
        "mapHref": null,
        "phone": "—",
        "partial": "Não foi possível carregar algumas informações do pub. Consulte o estabelecimento sobre os detalhes que não aparecem.",
        "partialLang": "pt",
        "failure": "Não foi possível carregar as informações do pub. Recarregue a página ou entre em contato com o estabelecimento.",
        "failureLang": "pt",
        "failureHidden": false,
        "partialHidden": true,
        "fields": [
          {
            "field": "address",
            "fixed": "ui-79",
            "value": "所在地は店舗にご確認ください"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": [
          "R64 multilingual content unavailable HTTP 503"
        ]
      },
      {
        "name": "partial fr",
        "status": "partial",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": false,
        "mapHref": "https://www.google.com/maps/search/?api=1&query=%E6%9E%B6%E7%A9%BAQA%E4%BD%8F%E6%89%80",
        "phone": "000-0000-0000",
        "partial": "Certaines informations du pub n’ont pas pu être chargées. Veuillez vous renseigner auprès du pub pour les informations manquantes.",
        "partialLang": "fr",
        "failure": "Les informations du pub n’ont pas pu être chargées. Veuillez recharger la page ou contacter le pub.",
        "failureLang": "fr",
        "failureHidden": true,
        "partialHidden": false,
        "fields": [
          {
            "field": "address",
            "fixed": null,
            "value": "架空QA住所"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": [
          "Content fields need review data/news.json"
        ]
      },
      {
        "name": "failure fr",
        "status": "fallback",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": true,
        "mapHref": null,
        "phone": "—",
        "partial": "Certaines informations du pub n’ont pas pu être chargées. Veuillez vous renseigner auprès du pub pour les informations manquantes.",
        "partialLang": "fr",
        "failure": "Les informations du pub n’ont pas pu être chargées. Veuillez recharger la page ou contacter le pub.",
        "failureLang": "fr",
        "failureHidden": false,
        "partialHidden": true,
        "fields": [
          {
            "field": "address",
            "fixed": "ui-79",
            "value": "所在地は店舗にご確認ください"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": [
          "R64 multilingual content unavailable HTTP 503"
        ]
      },
      {
        "name": "partial de",
        "status": "partial",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": false,
        "mapHref": "https://www.google.com/maps/search/?api=1&query=%E6%9E%B6%E7%A9%BAQA%E4%BD%8F%E6%89%80",
        "phone": "000-0000-0000",
        "partial": "Einige Informationen zum Pub konnten nicht geladen werden. Bitte erkundigen Sie sich beim Pub nach den fehlenden Angaben.",
        "partialLang": "de",
        "failure": "Die Informationen zum Pub konnten nicht geladen werden. Bitte laden Sie die Seite neu oder wenden Sie sich an den Pub.",
        "failureLang": "de",
        "failureHidden": true,
        "partialHidden": false,
        "fields": [
          {
            "field": "address",
            "fixed": null,
            "value": "架空QA住所"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": [
          "Content fields need review data/news.json"
        ]
      },
      {
        "name": "failure de",
        "status": "fallback",
        "calls": 15,
        "unique": 15,
        "allExpected": true,
        "mapHidden": true,
        "mapHref": null,
        "phone": "—",
        "partial": "Einige Informationen zum Pub konnten nicht geladen werden. Bitte erkundigen Sie sich beim Pub nach den fehlenden Angaben.",
        "partialLang": "de",
        "failure": "Die Informationen zum Pub konnten nicht geladen werden. Bitte laden Sie die Seite neu oder wenden Sie sich an den Pub.",
        "failureLang": "de",
        "failureHidden": false,
        "partialHidden": true,
        "fields": [
          {
            "field": "address",
            "fixed": "ui-79",
            "value": "所在地は店舗にご確認ください"
          },
          {
            "field": "hours",
            "fixed": "ui-80",
            "value": "店舗にご確認ください"
          }
        ],
        "warnings": [
          "R64 multilingual content unavailable HTTP 503"
        ]
      }
    ]
  },
  "failedAttempts": [
    "Direct git ls-remote: could not resolve host github.com; no full exact local browser asset transfer.",
    "Initial more extensive DOM harness timed out in execution environment; no test results accepted; replaced with reduced deterministic DOM/fetch doubles."
  ],
  "limitations": [
    "Full renderer source executed (only IIFE return instrumentation); minimal DOM contains only address/hours field nodes and required status/map nodes; no canonical layout, dynamic menu/event DOM, or actual browser run in F11.",
    "HTTP status/rejection and invalid/oversize body are controlled fetch doubles, not external HTTP. Timer and AbortController stubs mean actual timeout/abort NOT_RUN.",
    "Approved-only fixture contains 36 candidate texts for testing; no actual owner approvals, runtime file changes, release packaging, deployment, main, rights or billing changes.",
    "No independent or native-speaker QA."
  ],
  "next": "R109-F12: complete exact full-page asset transfer and Chromium start pipeline if supported; otherwise implement residual F08-06/09/10/11/12 in separate candidate with explicit approval gate and regression tests. Do not release. Preserve F11 evidence and do not rerun unchanged F09/F10 suites merely to inflate counts."
};
function makeFixture(){
 const pair=ja=>({ja,en:ja});return {"./content.json":{schema:1,address:pair("架空QA住所"),hours:pair(""),holiday:pair(""),phone:"000-0000-0000"},"./data/news.json":{notice:pair("")},"./data/photos.json":{},"./data/menu-beer.json":{items:[]},"./data/menu-whiskey.json":{items:[]},"./data/menu-cocktails.json":{items:[]},"./data/menu-soft.json":{items:[]},"./data/menu-food.json":{items:[]},"./data/visit.json":{},"./data/events.json":{items:[]},"./data/links.json":{items:[]},"./data/store-fields.json":{schema:1,hours:{mode:"非表示"},holiday:{mode:"非表示"},seating:{mode:"非表示"},admission:{mode:"非表示"}},"./data/special-hours.json":{items:[]},"./data/i18n-public.json":{version:1,entries:{}},"./data/ui-preview.json":{version:1,status:"approved-only",entries:{}}};
}
async function pipeline(js,extension,options){
 const data=makeFixture(),calls=[],warnings=[];if(options.edit)options.edit(data);
 const approved={version:1,status:options.preview?"preview-candidate":"approved-only",entries:extension.entries};if(options.approved||options.preview)data["./data/ui-preview.json"]=approved;
 function node(){return {dataset:{},hidden:false,textContent:"",lang:"",classList:{remove(){}},children:[],removeAttribute(k){delete this[k]},setAttribute(k,v){this[k]=v},replaceChildren(){this.children=[]},append(x){this.children.push(x)},addEventListener(){}}}
 const nodes={};const get=s=>nodes[s]??=node();
 const fields=["address","hours"].map(field=>{const e=node();e.dataset={field,lang:"ja"};return e});
 const document={documentElement:node(),querySelector:s=>s.startsWith('[data-category=')?null:get(s),querySelectorAll:s=>s==="[data-field]"?fields:[],createElement:()=>node()};
 const fetch=async path=>{calls.push(path);if(path===options.reject)throw Error("fixture rejection");return {ok:path!==options.http,status:503,text:async()=>path===options.bad?"{bad":path===options.oversize?"x".repeat(150001):JSON.stringify(data[path])}};
 const script=js.replace("(()=>{","return (()=>{").replace("start();})();","return start();})();");
 class Abort{constructor(){this.signal={}}abort(){}}
 await new Function("document","localStorage","fetch","AbortController","setTimeout","clearTimeout","console",script)(document,{getItem:()=>options.lang??"en"},fetch,Abort,()=>1,()=>{}, {warn:(...v)=>warnings.push(v.map(String).join(" "))});
 return {name:options.name,status:document.documentElement.dataset.contentStatus,calls:calls.length,unique:new Set(calls).size,allExpected:calls.every(p=>Object.hasOwn(data,p)),mapHidden:get("#map-link").hidden,mapHref:get("#map-link").href??null,phone:get("#phone-value").textContent,partial:get("#content-partial").textContent,partialLang:get("#content-partial").lang,failure:get("#content-failure").textContent,failureLang:get("#content-failure").lang,failureHidden:get("#content-failure").hidden,partialHidden:get("#content-partial").hidden,fields:fields.map(e=>({field:e.dataset.field,fixed:e.dataset.fixedUi??null,value:e.textContent})),warnings};
}
export async function run(js,extension){
 const scenarios=[{name:"normal",approved:true,expected:"loaded"},{name:"base reject",approved:true,reject:"./content.json",expected:"fallback"},{name:"bad base JSON",approved:true,bad:"./content.json",expected:"fallback"},{name:"oversize base",approved:true,oversize:"./content.json",expected:"fallback"},{name:"preview denied",preview:true,http:"./data/news.json",expected:"partial"},{name:"missing address",approved:true,expected:"partial",edit:d=>{d["./content.json"].address={ja:"",en:""}}},{name:"empty approvals",http:"./data/news.json",expected:"partial"},{name:"bad dynamic catalog",approved:true,bad:"./data/i18n-public.json",expected:"partial"},{name:"bad UI catalog",approved:true,bad:"./data/ui-preview.json",expected:"partial"}];
 for(const lang of ["ja","en","zh-Hans","ko","pt","fr","de"]){scenarios.push({name:"partial "+lang,lang,approved:true,http:"./data/news.json",expected:"partial"},{name:"failure "+lang,lang,approved:true,http:"./content.json",expected:"fallback"})}
 const tests=[],cases=[];const test=(name,pass)=>{tests.push({name,pass:!!pass});if(!pass)throw Error("FAIL "+name)};
 for(const o of scenarios){const r=await pipeline(js,extension,o);cases.push(r);test(o.name+" state",r.status===o.expected);test(o.name+" 15 endpoints",r.calls===15&&r.unique===15&&r.allExpected);test(o.name+" exclusive status",r.partialHidden===(r.status!=="partial")&&r.failureHidden===(r.status!=="fallback"));test(o.name+" map safety",r.status==="fallback"||o.name==="missing address"?r.mapHidden&&!r.mapHref:!r.mapHidden&&r.mapHref.includes(encodeURIComponent("架空QA住所")));test(o.name+" fixed fallback provenance",r.fields[1].fixed==="ui-80"&&r.fields[0].fixed===(r.status==="fallback"||o.name==="missing address"?"ui-79":null));
 if(r.status==="fallback")test(o.name+" phone cleared",r.phone==="—");
 if(r.status!=="loaded"){const key=r.status==="partial"?"ui-76":"ui-77",entry=extension.entries[key],lang=o.approved&&o.name!=="bad UI catalog"?(o.lang??"en"):"ja";test(o.name+" status language",(r.status==="partial"?r.partialLang:r.failureLang)===lang);test(o.name+" exact status text",(r.status==="partial"?r.partial:r.failure)===(lang==="ja"?entry.source:entry.translations[lang]))}
 }
 return {tests,cases};
}
if(process.argv[1]?.endsWith('f11-start-pipeline-qa.mjs')){const p=process.argv[2];if(!p)throw Error('Usage: node f11-start-pipeline-qa.mjs PINNED_WORKER');const worker=readFileSync(p,'utf8'),sha=s=>createHash('sha256').update(s,'utf8').digest('hex');if(sha(worker)!==receipt.source.workerSHA256)throw Error('worker drift');const {html,js}=extract(worker,f09.source.htmlAsset,f09.source.jsAsset),patched=patchAssets(html,js).js;if(sha(html)!==receipt.source.htmlSHA256||sha(js)!==receipt.source.jsSHA256||sha(patched)!==receipt.source.patchedJsSHA256)throw Error('asset drift');const r=await run(patched,candidateExtension);console.log(JSON.stringify({pass:r.tests.length,total:r.tests.length,cases:r.cases},null,2));}
