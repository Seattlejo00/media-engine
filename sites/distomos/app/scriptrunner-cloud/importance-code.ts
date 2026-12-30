// Source code for the worked example on /scriptrunner-cloud.
// Copied from the example files. Only blank lines, trailing whitespace and Windows line
// endings were removed; tabs in the Groovy original are kept as \t.

/** Importance_RISK.groovy, the unmodified original (Apache-2.0). */
export const importanceGroovy = `//Scripted Fields
//Field name : Importance
//Default Configuration Scheme for Importance
//Searcher : Number Searcher
//Template ; Number Field

def probability = getCustomFieldValue("Probability")
def impact = getCustomFieldValue("Impact")

def tempProb = ''

switch (probability)
 {
    case "0" :
     tempProb = 0
      break
\tcase "2" :
     tempProb = 2
      break
\tcase "4":
     tempProb = 4
      break
\tcase "6" :
     tempProb = 6
      break
\tcase "8" :
     tempProb = 8
      break
\tcase "10":
     tempProb = 10
      break
    default:
     tempProb = 0
 }

def tempimpact = ''

switch (impact)
 {
    case "0" :
     tempimpact = 0
      break
\tcase "2" :
     tempimpact = 2
      break
\tcase "4":
     tempimpact = 4
      break
\tcase "6" :
     tempimpact = 6
      break
\tcase "8" :
     tempimpact = 8
      break
\tcase "10":
     tempimpact = 10
      break
    default:
     tempimpact = 0
 }
if (tempProb)
 {
   return (double)(tempProb*tempimpact)
 }
else
 {
   return null
 }`;

/** importance.js, the Forge port as deployed in the Jira Cloud test. */
export const importancePort = `// Port of a ScriptRunner for Jira DC scripted field from
// https://github.com/Atlassian1989/scriptrunner-scriptedfields (commit 47f515f, Apache-2.0,
// original author Chander Inguva). Ported to Forge by Distomos; behavior verified by
// demo/harness against the unmodified original. Original file: Importance_RISK.groovy
import { groovyTruthy } from '../lib/groovy.js';

const ALLOWED = new Map([['0', 0], ['2', 2], ['4', 4], ['6', 6], ['8', 8], ['10', 10]]);
// Groovy switch with String cases compares against value.toString(); for a Jira select
// option that is the option text. Cloud returns selects as { value: "4", ... }.
const asSwitchKey = (v) => (v == null ? null : typeof v === 'object' ? String(v.value) : String(v));

export async function importance(jira, issueId) {
  const [pId, iId] = [await jira.fieldId('Probability'), await jira.fieldId('Impact')];
  const issue = await jira.issue(issueId, [pId, iId].filter(Boolean));
  const prob = ALLOWED.get(asSwitchKey(pId ? issue?.fields?.[pId] : null)) ?? 0;
  const impact = ALLOWED.get(asSwitchKey(iId ? issue?.fields?.[iId] : null)) ?? 0;
  // Original: if (tempProb) -> a probability of 0 is falsy and yields null, not 0. Preserved.
  return groovyTruthy(prob) ? prob * impact : null;
}`;

/** groovyTruthy, from groovy.js (the helper the port imports). */
export const groovyTruthySource = `/** Groovy truthiness for the value kinds these scripts see. */
export function groovyTruthy(v) {
  if (v === null || v === undefined || v === false) return false;
  if (typeof v === 'number') return v !== 0;
  if (typeof v === 'string') return v.length > 0;
  if (Array.isArray(v)) return v.length > 0;
  return true;
}`;
