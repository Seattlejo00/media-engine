import type { Metadata } from "next";
import { SiteHeader } from "../../site-header";
import { SiteFooter } from "../../site-footer";

const title = "What testing four ScriptRunner ports on Jira Cloud taught me — Distomos";
const description =
  "Counting the combined run, 24 of the 28 cases passed in full. None of the ports needed a code change.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/scriptrunner-cloud/lessons" },
  openGraph: { title, description, type: "article", url: "/scriptrunner-cloud/lessons" },
};

export default function Lessons() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="shell section study prose">
        <article>
          <p className="kicker">ScriptRunner · Lessons</p>
          <h1>What testing four ScriptRunner ports on Jira Cloud taught me</h1>
          <p>
            <em>By James, Distomos</em>
          </p>
          <p>
            ScriptRunner scripts on Jira Server and Data Center usually reach Jira through{" "}
            <code>ComponentAccessor</code> and the Java API. None of those Java APIs exist in Jira Cloud. To
            see where the risk sits, I ported four public, MIT-licensed Server scripts and tested them on a
            Jira Cloud developer site I set up. Three now use REST, and the validator is a Jira expression.
          </p>
          <p>
            One listener moves an In Progress Epic to Done when it&apos;s the only matching parent and all
            its outward &quot;Depends on&quot; Tasks are Done. A validator blocks Done while any of those
            Tasks is open. Another listener creates five sub-tasks for new Tasks with &quot;IT-service&quot;
            in Department. A scripted field shows due date changes after creation and goes blank when the
            date is cleared.
          </p>
          <h2>What was tested</h2>
          <p>
            The test plan had 27 cases across the four scripts, plus one combined run of the parent listener
            and validator. I ran them on 30 December 2026 with ScriptRunner for Jira Cloud 56.2.0, in one
            company-managed project, as the site admin.
          </p>
          <p>
            Counting the combined run, 24 of the 28 cases passed in full. One failed (S7), one passed in
            part (S1), one was blocked (P6) and one wasn&apos;t run (V7). None of the ports needed a code
            change.
          </p>
          <h2>The failure: a screen that didn&apos;t block a write</h2>
          <p>
            On Server, <code>IssueManager</code> ignores screens. In S7 I took Lead off the sub-task create
            screen, created an IT-service Task with Lead set, and expected each sub-task create to fail with
            HTTP 400.
          </p>
          <p>
            All five sub-tasks were created with Lead set, with no warning or error in the log. Lead was
            missing from the screen and from the Sub-task create metadata I fetched as admin, but Jira
            accepted the write.
          </p>
          <p>
            My expectation was out of date. Since October 2025, Atlassian&apos;s issue create and issue edit
            APIs no longer require a field to be on a screen. The field still needs to be associated with
            the project and issue type (<a
            href="https://community.developer.atlassian.com/t/deprecation-of-override-screen-security/97153">Atlassian&apos;s
            announcement</a>). That matches what I saw, but I haven&apos;t isolated it with a separate test.
            S7 still counts as a failure against my original expectation.
          </p>
          <h2>The setup bug that fails silently</h2>
          <p>
            The worst problem was in my own setup snippet for custom field IDs:
          </p>
          <div className="code-block">
            <pre>
              <code className="language-groovy">
                {"get('/rest/api/3/field').asObject(Map).body\n    .findAll { it.name in ['Department', 'Lead'] }\n    .collect { \"${it.name}: ${it.id}\" }\n"}
              </code>
            </pre>
          </div>
          <p>
            The lookup returned <code>[]</code> twice without an error. The endpoint returns a JSON list,
            and <code>asObject(List)</code> found both IDs. The ports used <code>asObject(Map)</code>{" "}for
            object responses, which worked. A ported script doing this would carry on as if the fields
            didn&apos;t exist.
          </p>
          <h2>Timing and identity</h2>
          <p>
            Cloud listeners run after the change, outside the user&apos;s request, and Adaptavist documents
            that events can take up to three minutes. In my runs the parent moved 1.779 s, 1.565 s and 5.537
            s after the last child closed. Three runs on a quiet sandbox are too few to plan around.
          </p>
          <p>
            When I closed two children from separate tabs 1.4 s apart, the parent moved once. The listener
            also fires on the parent&apos;s own update and logs a harmless &quot;no suitable dependent
            issue&quot; warning, which is easy to misread as a failure.
          </p>
          <p>
            Each listener runs as the current user or the add-on user. The parent listener used the current
            user, and the parent&apos;s history showed me, not the app. The sub-task listener used the
            add-on user so it could set Reporter, so each sub-task&apos;s Creator is the app.
          </p>
          <h2>Validators and scripted fields</h2>
          <p>
            ScriptRunner&apos;s Cloud validators only accept Jira expressions. This one fit, and handled 15
            links without hitting the expression limit. With no per-rule off switch, testing the listener
            alone meant pulling the validator from the workflow and re-adding it.
          </p>
          <p>
            The scripted field updated when the due date changed, though an open issue kept the old value
            until I reloaded it. The 255-character text limit fits about 21 dates, and the port&apos;s
            truncation worked. The field got a global context with no project option, and adding it to
            screens put it in a field scheme another project shares. Agree on that before installing it in
            production.
          </p>
          <h2>What I couldn&apos;t test</h2>
          <p>
            I invited a second, non-admin user but never signed in as them. That blocked P6, which checks
            whose name appears on the parent&apos;s transition when a non-admin closes the last child. It
            also left S1 partial: Assignee and Lead were copied to all five sub-tasks, but I can&apos;t
            confirm the account was that user. I skipped V7, which needs issue security levels, so I
            don&apos;t know whether the validator counts links to issues the user can&apos;t see. This was
            also one sandbox project, not a migrated production site.
          </p>
          <p>
            The test plan, results and code are in the <a
            href="https://distomostech.com/scriptrunner-cloud/case-study">case study</a>.
          </p>
          <h2>If you&apos;re porting your own scripts</h2>
          <ul>
            <li>Check whether each endpoint returns a list or an object.</li>
            <li>Trigger each listener as a non-admin and check whose name appears in Jira.</li>
            <li>Write at least one case you expect to fail, and confirm it does.</li>
            <li>Move hardcoded field, status and transition IDs into config and fill them from the migration&apos;s ID mapping.</li>
            <li>Tell users that listeners run later, so they may need to refresh.</li>
          </ul>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
