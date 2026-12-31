import type { Metadata } from "next";
import { SiteHeader } from "../../site-header";
import { SiteFooter } from "../../site-footer";

const title = "Four ScriptRunner ports to Jira Cloud — Distomos case study";
const description =
  "Two listeners, a validator and a scripted field tested on Jira Cloud. See the code and what happened in all 28 cases.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/scriptrunner-cloud/case-study" },
  openGraph: { title, description, type: "article", url: "/scriptrunner-cloud/case-study" },
};

export default function CaseStudy() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="shell section study prose">
        <article>
          <p className="kicker">ScriptRunner · Case study</p>
          <h1>Porting four ScriptRunner for Jira Server scripts to Cloud: what changed and what broke</h1>
          <p>
            <em>By James · Distomos · December 30, 2026</em>
          </p>
          <blockquote>
            <p>
              <strong>Status:</strong> Tested on a live Jira Cloud developer site with ScriptRunner 56.2.0 on
              2026-12-30. 24 of 28 cases passed in full. One failed, one passed only in part, one was blocked
              and one was not run. Details are in <a href="#results">Results</a>.
            </p>
          </blockquote>
          <nav aria-label="In this study">
            <a href="#scripts">Four scripts</a>
            <a href="#comparison">Code comparisons</a>
            <a href="#changes">What broke</a>
            <a href="#results">Results</a>
            <a href="#plan">Test plan</a>
            <a href="#credits">Credits</a>
          </nav>
          <h2 id="problem">The problem</h2>
          <p>
            If you run ScriptRunner on Jira Server or Data Center, your scripts probably call Jira&apos;s Java
            API through <code>ComponentAccessor</code>. None of that exists in Jira Cloud. ScriptRunner for Jira
            Cloud runs outside Jira and talks to it through the public REST APIs <a href="#ref-A10">[A10]</a>
            <a href="#ref-A14">[A14]</a>. The Jira Cloud Migration Assistant copies your scripted features over,
            but deactivates them with the code commented out <a href="#ref-A14">[A14]</a>. Someone has to
            rewrite each one.
          </p>
          <p>
            The rewrite is usually not the hard part. The hard part is the behaviour that changes even when the
            code is correct:
          </p>
          <ul>
            <li>
              Listeners that ran synchronously now run after the fact, sometimes minutes later{" "}
              <a href="#ref-A8">[A8]</a>
              <a href="#ref-A10">[A10]</a>.
            </li>
            <li>
              Validators can no longer be Groovy at all <a href="#ref-A6">[A6]</a>.
            </li>
            <li>
              Scripted fields are recalculated at different times <a href="#ref-A4">[A4]</a>.
            </li>
            <li>
              Every hardcoded ID in your scripts points at something else after migration{" "}
              <a href="#ref-T3">[T3]</a>.
            </li>
            <li>
              Users are identified by account ID, not username <a href="#ref-T2">[T2]</a>.
            </li>
          </ul>
          <p>
            To show what that looks like in practice without using anyone&apos;s private code, I took four real,
            MIT-licensed ScriptRunner Server/DC scripts from public GitHub repositories and ported them. See the{" "}
            <a href="#credits">original scripts and MIT licenses</a>.
          </p>
          <h2 id="scripts">The scripts</h2>
          <div className="table-scroll" tabIndex={0}>
            <table className="case-table">
              <thead>
                <tr>
                  <th>Script</th>
                  <th>Type</th>
                  <th>What it does</th>
                  <th>Java API it depends on</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Parent auto-transition</td>
                  <td>Listener</td>
                  <td>When every &quot;Depends on&quot; child is done, moves the parent to done</td>
                  <td>
                    <code>IssueLinkManager</code>, <code>ConstantsManager</code>, <code>IssueService</code>,{" "}
                    <code>JiraAuthenticationContext</code>
                  </td>
                </tr>
                <tr>
                  <td>Child closure validator</td>
                  <td>Workflow validator</td>
                  <td>Blocks a transition while any &quot;Depends on&quot; child is not done</td>
                  <td>
                    <code>IssueLinkManager</code>
                  </td>
                </tr>
                <tr>
                  <td>Create sub-tasks</td>
                  <td>Listener</td>
                  <td>
                    If Department contains &quot;IT-service&quot;, creates five sub-tasks copying reporter,
                    assignee and a Lead field
                  </td>
                  <td>
                    <code>IssueFactory</code>, <code>IssueManager</code>, <code>SubTaskManager</code>,{" "}
                    <code>CustomFieldManager</code>, <code>ConstantsManager</code>
                  </td>
                </tr>
                <tr>
                  <td>Due date history</td>
                  <td>Scripted field</td>
                  <td>Lists every value the due date has been changed to</td>
                  <td>
                    <code>ChangeHistoryManager</code>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            The first and third are the heavy ones: six different Java API managers between them, all reached
            through <code>ComponentAccessor</code>.
          </p>
          <h2 id="comparison">Before and after</h2>
          <h3>1. Parent auto-transition (listener)</h3>
          <p>Server/DC: read links and transition through the Java API, as the logged-in user.</p>
          <div className="code-block">
            <pre>
              <code className="language-groovy">
                {
                  "def issueLinkManager = ComponentAccessor.getIssueLinkManager()\ndef issueService = ComponentAccessor.getIssueService()\n...\nfor( inIssueLink in issueLinkManager.getInwardLinks(issue.getId()) ) { ... }\n...\ndef transitionValidationResult = issueService.validateTransition(user, parentIssue.getId(), actionId, new IssueInputParametersImpl())\nif( transitionValidationResult.isValid() ) {\n    if( !issueService.transition(user, transitionValidationResult).isValid() ) {\n        ...\n"
                }
              </code>
            </pre>
          </div>
          <p>
            (Excerpts. <code>...</code> marks lines left out.)
          </p>
          <p>
            Cloud: the same steps through REST. Links come back on the issue; &quot;validate&quot; becomes
            &quot;is this transition in the list the user is allowed to do&quot;.
          </p>
          <div className="code-block">
            <pre>
              <code className="language-groovy">
                {
                  "def childResp = get(\"/rest/api/3/issue/${triggerKey}\")\n        .queryString('fields', 'issuelinks')\n        .asObject(Map)\nfor (link in (childResp.body.fields.issuelinks ?: [])) {\n    def source = link.inwardIssue      // inward link: the other issue is the source\n    ...\n}\n...\ndef transResp = get(\"/rest/api/3/issue/${parentKey}/transitions\").asObject(Map)\ndef transition = transResp.body.transitions.find { it.name == TRANSITION_NAME }\npost(\"/rest/api/3/issue/${parentKey}/transitions\")\n        .header('Content-Type', 'application/json')\n        .body([transition: [id: transition.id]])\n        .asString()\n"
                }
              </code>
            </pre>
          </div>
          <p>
            The code change is mechanical. The behaviour change is not: on Server the parent moved in the same
            request as the child. In Cloud it moves when the listener runs, which can be up to a few minutes
            later <a href="#ref-A8">[A8]</a>, so the user sees the old status until they refresh{" "}
            <a href="#ref-A11">[A11]</a>.
          </p>
          <h3>2. Child closure validator</h3>
          <p>Server/DC: Groovy, returning true or false.</p>
          <div className="code-block">
            <pre>
              <code className="language-groovy">
                {
                  "for( outIssueLink in issueLinkManager.getOutwardLinks(issue.getId()) ) {\n    childIssue = outIssueLink.getDestinationObject()\n    if( childIssue.getIssueTypeId() == childIssueTypeId &&\n    outIssueLink.getIssueLinkType().getOutward() == outwardLinkName ) {\n        if( childIssue.getStatus().getId() != childDoneStatusId ) {\n            return false\n        }\n    }\n}\nreturn true\n"
                }
              </code>
            </pre>
          </div>
          <p>
            Cloud: a Jira expression. ScriptRunner for Jira Cloud validators only accept Jira expressions;
            Groovy and REST calls are not available there <a href="#ref-A6">[A6]</a>.
          </p>
          <div className="code-block">
            <pre>
              <code>
                {
                  "issue.links\n  .filter(link => link.direction == 'outward'\n               && link.type.outward == 'Depends on'\n               && link.linkedIssue.issueType.name == 'Task')\n  .every(link => link.linkedIssue.status.name == 'Done')\n"
                }
              </code>
            </pre>
          </div>
          <p>
            This one ported cleanly because the logic fits in an expression. A validator that called another
            system, or did anything Jira expressions cannot, would have no direct Cloud equivalent. The nearest
            options run after the transition and cannot block it <a href="#ref-A2">[A2]</a>
            <a href="#ref-A17">[A17]</a>.
          </p>
          <h3>3. Create sub-tasks (listener)</h3>
          <p>Server/DC: build issues in memory and save them.</p>
          <div className="code-block">
            <pre>
              <code className="language-groovy">
                {
                  'MutableIssue newSubTask = issueFactory.getIssue()\nnewSubTask.setReporterId(issue.reporterId)\nnewSubTask.setAssigneeId(issue.assigneeId)\nnewSubTask.setCustomFieldValue(lead, issue.getCustomFieldValue(lead))\nnewSubTask.setParentObject(issue)\nnewSubTask.setIssueTypeId(constantManager.getAllIssueTypeObjects().find{ it.getName() == "Sub-task" }.id)\nissueManager.createIssueObject(user, newIssueParams)\nsubTaskManager.createSubTaskIssueLink(issue, newSubTask, user)\n'
                }
              </code>
            </pre>
          </div>
          <p>Cloud: one REST create per sub-task, with users as account IDs and the parent as a field.</p>
          <div className="code-block">
            <pre>
              <code className="language-groovy">
                {
                  "def fields = [\n    project  : [id: f.project.id],\n    parent   : [key: parentKey],\n    issuetype: [id: subtaskType.id],\n    summary  : summary,\n    assignee : f.assignee?.accountId ? [accountId: f.assignee.accountId] : null,\n]\nif (f.reporter?.accountId) fields.reporter = [accountId: f.reporter.accountId]\nif (leadValue != null) fields[LEAD_FIELD] = leadValue\npost('/rest/api/3/issue')\n        .header('Content-Type', 'application/json')\n        .body([fields: fields])\n        .asObject(Map)\n"
                }
              </code>
            </pre>
          </div>
          <h3>4. Due date history (scripted field)</h3>
          <p>Server/DC: one call to the change history manager.</p>
          <div className="code-block">
            <pre>
              <code className="language-groovy">
                {
                  'def items = ComponentAccessor.getChangeHistoryManager().getChangeItemsForField(issue, "duedate")\nitems.each { item ->\n    dateStrings.add(item.getToString()?.substring(0,10))\n}\n'
                }
              </code>
            </pre>
          </div>
          <p>Cloud: page through the changelog endpoint and filter.</p>
          <div className="code-block">
            <pre>
              <code className="language-groovy">
                {
                  "def page = get(\"/rest/api/3/issue/${key}/changelog\")\n        .queryString('startAt', startAt)\n        .queryString('maxResults', 100)\n        .asObject(Map)\npage.body.values.each { h ->\n    h.items.findAll { it.fieldId == 'duedate' }.each { item ->\n        String to = item['toString'] as String\n        entries << [order: (h.id as Long), text: (to == null ? '' : to.take(10))]\n    }\n}\n"
                }
              </code>
            </pre>
          </div>
          <h2 id="changes">What broke, and how each was handled</h2>
          <p>
            These are the problems I found while porting, by reading the originals against the Cloud docs. The
            live test results are in the Results section below. Not every prediction held up; see point 5.
          </p>
          <p>
            <strong>1. Hardcoded IDs.</strong> Three of the four scripts hardcode issue type, status, custom
            field or transition IDs. After migration those IDs belong to different things or nothing at all{" "}
            <a href="#ref-T3">[T3]</a>. <em>Handled:</em> statuses and issue types are matched by name (names
            are unique per site, so the result is the same), and custom field and transition IDs are in a config
            block at the top of each script, to be filled from the migration&apos;s ID mapping report.
          </p>
          <p>
            <strong>2. Validators cannot be Groovy.</strong> <em>Handled:</em> rewritten as a Jira expression.
            Two leftovers to watch: <code>issue.links</code> counts as an expensive operation in Jira
            expressions <a href="#ref-T1">[T1]</a>, so an issue with many links could hit the limit{" "}
            <a href="#ref-A6">[A6]</a>; and it is not yet confirmed whether links to issues the user cannot see
            are included. Both have test cases.
          </p>
          <p>
            <strong>3. Listener timing.</strong> Server listeners ran inside the user&apos;s request{" "}
            <a href="#ref-A10">[A10]</a>. Cloud listeners run on events after the change, and Forge events can
            take up to 3 minutes to arrive <a href="#ref-A8">[A8]</a>. Event order is not preserved{" "}
            <a href="#ref-A11">[A11]</a>. <em>Handled:</em> nothing in code can make this synchronous. The
            parent listener tolerates two runs racing (the second finds the transition gone and logs a warning).
            The sub-task listener&apos;s users need to know sub-tasks appear after a refresh. The test plan
            measures the actual delay.
          </p>
          <p>
            <strong>4. Who the script acts as.</strong> On Server both listeners acted as the logged-in user. In
            Cloud you choose &quot;Current User&quot; or &quot;ScriptRunner Add-On User&quot; per listener{" "}
            <a href="#ref-A1">[A1]</a>. <em>Handled:</em> the parent listener runs as Current User, so a user
            who could not transition the parent still cannot cause it to move. The sub-task listener runs as the
            add-on user, because setting Reporter needs a permission most users lack. The cost: the Creator
            field on the sub-tasks shows the app user, not the person. That trade-off is written down for the
            client to decide, not hidden.
          </p>
          <p>
            <strong>5. Screens no longer block API writes.</strong> Server&apos;s <code>IssueManager</code>{" "}
            ignored screens. I expected Cloud&apos;s REST create and edit to accept only fields on the relevant
            screen (Adaptavist documents this for edits <a href="#ref-A11">[A11]</a>), so the test plan
            includes a deliberate failure case with the Lead field removed from the create screen.{" "}
            <em>Live result:</em> my expectation was out of date. Since October 2025, Atlassian&apos;s issue
            create and issue edit APIs no longer require a field to be on a screen. The field still needs to be
            associated with the project and issue type, as{" "}
            <a href="https://community.developer.atlassian.com/t/deprecation-of-override-screen-security/97153">
              Atlassian announced
            </a>
            . The sub-tasks were created with Lead set even though Lead was off the screen (case S7 below).
            That matches the change, but I haven&apos;t isolated it with a separate test.
          </p>
          <p>
            <strong>6. Usernames are gone.</strong> Reporter and assignee are copied by <code>accountId</code>{" "}
            <a href="#ref-T2">[T2]</a>
            <a href="#ref-A15">[A15]</a>. A field&apos;s read format is not always its write format in REST, so
            a small helper converts user and option values before writing them back.
          </p>
          <p>
            <strong>7. The sub-task type name.</strong> The original looks up an issue type named exactly{" "}
            <code>Sub-task</code> and would throw a NullPointerException if there is none. A new Cloud site may
            name it differently. <em>Handled:</em> the port looks for a sub-task type in the project with either
            spelling.
          </p>
          <p>
            <strong>8. Scripted field recompute and size.</strong> Cloud scripted fields are calculated when the
            issue is viewed or updated, and do not update on their own <a href="#ref-A4">[A4]</a>; there is no
            full re-index <a href="#ref-A12">[A12]</a>. Changing the due date is an update, so this field should
            refresh, but JQL and list views can show stale values for issues nobody has opened. A Text scripted
            field also caps at 255 characters <a href="#ref-A5">[A5]</a>, about 21 dates. <em>Handled:</em> the
            port truncates with a log warning and the notes say to switch to the Paragraph type for long
            histories. The field also now costs two or more REST calls per issue view, which count toward the
            site&apos;s rate limit <a href="#ref-A8">[A8]</a>.
          </p>
          <p>
            <strong>9. Two quirks kept on purpose.</strong> The scripted field&apos;s header says &quot;old
            values&quot; but the code returns every value the due date was set <em>to</em>, including the
            current one, and a cleared due date leaves an empty slot in the list. The port reproduces both. A
            migration should change behaviour only when someone decides it should.
          </p>
          <h2 id="results">Results</h2>
          <p>
            I tested this on a live Jira Cloud developer site with ScriptRunner 56.2.0 on 2026-12-30. It was a
            sandbox site I set up for this, with one company-managed Kanban project. I ran the tests myself as
            the site admin (&quot;User A&quot;). I invited a second, non-admin user (&quot;User B&quot;), but
            never signed in as them, so the cases that depended on User B are marked blocked rather than passed.
            I tested all four ports without changing their code.
          </p>
          <div className="table-scroll" tabIndex={0}>
            <table className="case-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Test date and ScriptRunner for Jira Cloud version</td>
                  <td>2026-12-30, ScriptRunner for Jira Cloud 56.2.0 (Forge)</td>
                </tr>
                <tr>
                  <td>Parent auto-transition: cases P1 to P7</td>
                  <td>6 passed, 0 failed, 1 blocked (P6)</td>
                </tr>
                <tr>
                  <td>Measured delay, last child done to parent done</td>
                  <td>
                    1.779 s (P2). 1.565 s in the race case (P7). 5.537 s with the validator also active
                    (combined case C1).
                  </td>
                </tr>
                <tr>
                  <td>Child closure validator: cases V1 to V7</td>
                  <td>6 passed, 0 failed, 1 not run (V7)</td>
                </tr>
                <tr>
                  <td>Create sub-tasks: cases S1 to S7</td>
                  <td>5 passed, 1 partly passed with the User B checks blocked (S1), 1 failed (S7)</td>
                </tr>
                <tr>
                  <td>Due date history: cases D1 to D6</td>
                  <td>6 passed, 0 failed</td>
                </tr>
                <tr>
                  <td>Combined run, listener plus validator: case C1</td>
                  <td>1 passed</td>
                </tr>
                <tr>
                  <td>
                    <strong>Total</strong>
                  </td>
                  <td>
                    <strong>28 cases: 24 passed in full, 1 partial, 1 failed, 1 blocked, 1 not run</strong>
                  </td>
                </tr>
                <tr>
                  <td>Code changes needed during testing</td>
                  <td>
                    None to any of the four ports. One setup snippet from the test plan was wrong (the{" "}
                    <code>asObject(Map)</code> bug below), and one of my own read-only test helpers needed a
                    syntax fix.
                  </td>
                </tr>
                <tr>
                  <td>Behaviour differences confirmed on the live site</td>
                  <td>
                    Listener runs after the change and not in the same request. Sub-task Creator is the app
                    user. The scripted field refreshes on update, but an open issue view shows the old value
                    until you refresh. The screen check predicted for S7 did not happen.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            The full test plan, with setup steps, inputs and expected outputs, is in the{" "}
            <a href="#plan">test plan</a>.
          </p>
          <h3>What failed, and what I couldn&apos;t test</h3>
          <p>
            <strong>S7 failed. The screen restriction I expected did not happen.</strong> I took the Lead field
            off the sub-task create screen and created an IT-service Task with Lead set. I expected each
            sub-task create to fail with HTTP 400 (point 5 above). That didn&apos;t happen. All five sub-tasks
            were created, each with Lead set, and the log showed no warning or error. While Lead was off the
            screen, Jira&apos;s create metadata for Sub-task left it out, so the screen change did take effect.
            Jira accepted the write anyway. My expectation was out of date: since October 2025,
            Atlassian&apos;s issue create and issue edit APIs no longer require a field to be on a screen, as
            long as the field is associated with the project and issue type (
            <a href="https://community.developer.atlassian.com/t/deprecation-of-override-screen-security/97153">
              Atlassian&apos;s announcement
            </a>
            ). That matches what I saw, but I haven&apos;t isolated it with a separate test. S7 stays recorded
            as a failure against the result I originally expected. If you&apos;re porting a script that relies
            on a screen to stop a field being set, don&apos;t count on that for REST writes.
          </p>
          <p>
            <strong>P6 blocked.</strong> This case checks that when User B closes the last child, the
            parent&apos;s history shows User B and not the app user. I had no signed-in User B session, so I
            didn&apos;t run it. P2 did confirm that the parent transition is recorded as the person who closed
            the child (User A) and not as the app user.
          </p>
          <p>
            <strong>S1 only partly passed.</strong> All five sub-tasks were created in the right order, with the
            right type, with Reporter = User A and Creator = the ScriptRunner app. Assignee and Lead were
            copied, and their account IDs matched the parent&apos;s on all five sub-tasks. But I set those
            fields to an account I found by searching for User B&apos;s email, and I never signed in as User B,
            so I can&apos;t fully confirm it was User B. I&apos;ve marked that part blocked.
          </p>
          <p>
            <strong>V7 not run.</strong> This optional case needs issue security levels, and I skipped it. So
            one open question from point 2 is still open: whether the validator&apos;s <code>issue.links</code>{" "}
            includes links to issues the user can&apos;t see.
          </p>
          <h3>Other findings</h3>
          <ul>
            <li>
              <strong>
                The <code>asObject(Map)</code> field lookup bug.
              </strong>{" "}
              The test plan&apos;s setup snippet for finding custom field IDs was{" "}
              <code>get(&apos;/rest/api/3/field&apos;).asObject(Map).body</code>. On the live site it returned{" "}
              <code>[]</code>, twice. That endpoint returns a JSON list, not an object. Deserialising it as a{" "}
              <code>Map</code> gives back nothing, and you get no error. Changing it to{" "}
              <code>asObject(List)</code> returned the two field IDs correctly. None of the four ports call this
              endpoint. Every <code>asObject(Map)</code> call in the ports reads an endpoint that returns an
              object, and they all worked. But this is an easy mistake to make in a Cloud port, and because it
              fails silently, a script that looks up fields this way would just find nothing.
            </li>
            <li>
              <strong>Type checking errors that don&apos;t matter.</strong> The ScriptRunner editor flagged
              static type checking errors on the parent listener, the sub-task listener, the scripted field (six
              of them, all &quot;No such property ... for class: java.lang.Object&quot; or similar) and on the
              transition setup snippet. None of them stopped the script from saving or running. In Cloud you get
              these whenever you read untyped REST JSON. Expect clients to ask about them.
            </li>
            <li>
              <strong>Listener timing was much faster than the documented worst case.</strong> The parent moved
              1.8 to 5.5 seconds after the last child, against a documented ceiling of up to 3 minutes{" "}
              <a href="#ref-A8">[A8]</a>. That&apos;s three measurements on a quiet sandbox, not a figure you
              can plan around.
            </li>
            <li>
              <strong>The race case behaved.</strong> In P7 I closed the last two children from separate tabs,
              1.4 s apart. The parent moved to Done exactly once, and neither run logged the &quot;not
              valid&quot; warning I had allowed for.
            </li>
            <li>
              <strong>The listener also fires on the parent&apos;s own update.</strong> When the parent moves,
              that is an Issue Updated event too, so the listener runs again on the parent and logs &quot;There
              is no suitable dependent issue to transfer&quot;. It&apos;s harmless, but it adds warning noise to
              the logs that someone could misread as a failure.
            </li>
            <li>
              <strong>The validator handled 15 links without hitting the expression limit</strong> (V6). I
              didn&apos;t test larger link counts.
            </li>
            <li>
              <strong>Scripted field staleness was smaller than I expected.</strong> For D5 I changed the due
              date inline in the issue list without opening the issue. The list showed the old value for a few
              seconds, then the new one after re-running the search, still without opening the issue. The update
              triggered the recompute. Inside an open issue, the field kept the old value until I refreshed the
              page (D3).
            </li>
            <li>
              <strong>The 255-character cap and truncation worked as written</strong> (D6). The field showed
              exactly 255 characters ending in <code>2027-03-21, ...</code> and logged a truncation warning. The
              two deliberate quirks (the current value is included, and a cleared date leaves an empty slot)
              reproduced exactly (D3, D4).
            </li>
            <li>
              <strong>Scripted fields are global.</strong> Creating the scripted field made a Jira custom field
              with global context, and the form had no project option. Jira no longer lets you restrict or
              delete a global context. Adding it to the project&apos;s screens also added it to the default
              field scheme, which another project on the site shares. On a real client site, this is something
              to agree on before installing.
            </li>
            <li>
              <strong>No per-rule disable switch for validators.</strong> To test the listener without the
              validator, I had to remove the validator from the workflow and add it back later. On a production
              workflow, that&apos;s a change to plan, not a toggle.
            </li>
            <li>
              <strong>Project default assignee does not leak in.</strong> In S3, with the project default
              assignee set to the project lead, sub-tasks of an unassigned parent stayed Unassigned, as on
              Server.
            </li>
            <li>
              <strong>Incidental UI errors.</strong> Some direct Jira URLs redirected to a personalization
              questionnaire, and loading one board URL once showed &quot;Something went wrong on our end&quot;.
              These happened while I was navigating, never during a test transition, and loading the plain board
              worked.
            </li>
          </ul>
          <p>
            After testing, both listeners were saved as Disabled. The validator and the scripted field are still
            installed. The test issues were kept for inspection.
          </p>
          <h2 id="report">If you are planning the same move</h2>
          <p>
            Most Server-to-Cloud ScriptRunner work looks like this: the code is rewritable, and the risk is in
            timing, permissions, screens and IDs. Those are easier to deal with before cutover than after users
            notice.
          </p>
          <p>
            If it would help, send me five of your scripts and I will write up a short risk report for free:
            what ports directly, what changes behaviour, and what has no Cloud equivalent. No obligation.{" "}
            <a href="/scriptrunner-cloud#risk-report">Get a free 5-script risk report</a>.
          </p>
          <p>
            More on what the testing taught me:{" "}
            <a href="/scriptrunner-cloud/lessons">What testing four ScriptRunner ports on Jira Cloud taught me</a>.
          </p>
          <details id="plan">
            <summary>Test plan for all 28 cases</summary>
            <p>
              This copy corrects the field lookup in step 0.5 to use <code>asObject(List)</code>.
            </p>
            <p>
              This is the original sandbox test procedure. File paths identify the scripts used in the test. See
              the <a href="#results">results</a> for the recorded outcomes.
            </p>
            <p>
              Where this plan says &quot;Expected&quot;, the value comes from reading the original Server/DC
              script and working out what it would do with the same data. None of the originals have been run on
              a Server/DC instance for this case study either. If a result differs, record it; do not adjust the
              expected value to match.
            </p>
            <p>Script references:</p>
            <ul>
              <li>
                P = <code>scripts/parent-auto-transition</code>
              </li>
              <li>
                V = <code>scripts/child-closure-validator</code>
              </li>
              <li>
                S = <code>scripts/create-subtasks-listener</code>
              </li>
              <li>
                D = <code>scripts/due-date-history-field</code>
              </li>
            </ul>
            <hr />
            <h3>0. One-time setup</h3>
            <h4>0.1 Site and app</h4>
            <ol>
              <li>
                Create a free Atlassian Cloud developer site (Atlassian&apos;s developer site signup, linked
                from developer.atlassian.com). Pick Jira.
              </li>
              <li>
                Install ScriptRunner for Jira Cloud from the Atlassian Marketplace with a free trial: Apps &gt;
                Explore more apps &gt; search &quot;ScriptRunner for Jira Cloud&quot; &gt; Try it free.
              </li>
              <li>
                Invite a second user (call them <strong>User B</strong>) with a different email address you
                control. You are <strong>User A</strong> (site admin).
              </li>
              <li>
                Note the date and ScriptRunner version (ScriptRunner &gt; About, or Manage apps) in the results
                table at the end. Adaptavist changes Cloud behaviour often (for example, the Forge events switch
                [A2]), so the version matters when reading results later.
              </li>
            </ol>
            <h4>0.2 Project</h4>
            <ol>
              <li>
                Create a <strong>company-managed</strong> Kanban software project. Name: <code>Test</code>, key:{" "}
                <code>TEST</code>. The key matters: script P checks for it. (Team-managed projects handle custom
                fields, workflows and sub-tasks differently. Do not use one for this plan.)
              </li>
              <li>
                Confirm the project has issue types <strong>Epic</strong>, <strong>Task</strong> and a sub-task
                type, and statuses <strong>To Do</strong>, <strong>In Progress</strong>, <strong>Done</strong>.
                Write down the exact name of the sub-task type (for example <code>Subtask</code> or{" "}
                <code>Sub-task</code>): ________
              </li>
            </ol>
            <h4>0.3 Link type</h4>
            <p>Settings (gear) &gt; Work items (or Issues) &gt; Issue linking &gt; Add a new link type:</p>
            <ul>
              <li>
                Name: <code>Dependency</code>
              </li>
              <li>
                Outward description: <code>Depends on</code>
              </li>
              <li>
                Inward description: <code>Blocks</code>
              </li>
            </ul>
            <p>
              This is the link type the original scripts assume (outward <code>Depends on</code> seen from the
              parent, inward <code>Blocks</code> seen from the child). It is not one of the Cloud defaults. Note
              that the default <code>Blocks</code> link type uses lowercase <code>blocks</code> /{" "}
              <code>is blocked by</code>, which is a different type and should be ignored by the scripts.
            </p>
            <h4>0.4 Custom fields (for S)</h4>
            <p>Settings &gt; Work items &gt; Custom fields &gt; Create custom field:</p>
            <ol>
              <li>
                <strong>Department</strong>, type Checkboxes, options <code>IT-service</code> and{" "}
                <code>Finance</code>.
              </li>
              <li>
                <strong>Lead</strong>, type User Picker (single user).
              </li>
            </ol>
            <p>
              For both, choose the TEST project&apos;s screens, including the screen used by the sub-task type
              for create, edit and view. In a new company-managed project all issue types normally share one
              screen scheme, so adding to that project&apos;s screens is usually enough. Check that{" "}
              <strong>Reporter</strong> is on the create screen too (it is by default).
            </p>
            <h4>0.5 Look up IDs with the Script Console</h4>
            <p>ScriptRunner &gt; Script Console. Run each snippet and write down the output.</p>
            <p>Field IDs:</p>
            <div className="code-block">
              <pre>
                <code className="language-groovy">
                  {
                    "get('/rest/api/3/field').asObject(List).body\n    .findAll { it.name in ['Department', 'Lead'] }\n    .collect { \"${it.name}: ${it.id}\" }\n"
                  }
                </code>
              </pre>
            </div>
            <p>
              Department: <code>customfield_______</code> Lead: <code>customfield_______</code>
            </p>
            <p>
              Transitions available from In Progress (create any Epic, move it to In Progress, put its key in
              place of TEST-1):
            </p>
            <div className="code-block">
              <pre>
                <code className="language-groovy">
                  {
                    "get('/rest/api/3/issue/TEST-1/transitions').asObject(Map).body.transitions\n    .collect { \"${it.id} ${it.name} -> ${it.to.name}\" }\n"
                  }
                </code>
              </pre>
            </div>
            <p>
              Confirm there is a transition named <code>Done</code> that goes to <code>Done</code>. Transition
              ID: ______. If the name is different, set <code>TRANSITION_NAME</code> in P&apos;s{" "}
              <code>cloud.groovy</code> to match.
            </p>
            <h4>0.6 Where to read logs</h4>
            <p>
              Each listener has an execution history in ScriptRunner &gt; Script Listeners (open the listener
              and look at its logs/history). Scripted field logs are on the scripted field&apos;s page.{" "}
              <code>logger.warn</code> lines appear there. Keep this view open during P and S.
            </p>
            <hr />
            <h3>1. Script P: parent auto-transition listener</h3>
            <h4>Install</h4>
            <p>ScriptRunner &gt; Script Listeners &gt; Create Script Listener:</p>
            <ul>
              <li>
                Name: <code>Parent auto-transition (port)</code>
              </li>
              <li>
                On these events: <strong>Issue Updated</strong>
              </li>
              <li>
                In these projects: <strong>TEST</strong>
              </li>
              <li>
                Run code as: <strong>Current User</strong>
              </li>
              <li>
                Code: paste <code>scripts/parent-auto-transition/cloud.groovy</code>. Leave the config block as
                is (<code>Epic</code>, <code>Task</code>, <code>Done</code>, <code>In Progress</code>,{" "}
                <code>TRANSITION_NAME = &apos;Done&apos;</code>) unless step 0.5 showed a different transition
                name.
              </li>
            </ul>
            <p>
              Disable listener S and the validator V while running this section, so results are not mixed.
              (Section 5 tests them together.)
            </p>
            <h4>Data</h4>
            <div className="table-scroll" tabIndex={0}>
              <table className="case-table">
                <thead>
                  <tr>
                    <th>Key (yours may differ)</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Links</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>P-EPIC</td>
                    <td>Epic</td>
                    <td>In Progress</td>
                    <td>Depends on P-T1, Depends on P-T2</td>
                  </tr>
                  <tr>
                    <td>P-T1</td>
                    <td>Task</td>
                    <td>To Do</td>
                    <td>(shows &quot;Blocks P-EPIC&quot;)</td>
                  </tr>
                  <tr>
                    <td>P-T2</td>
                    <td>Task</td>
                    <td>To Do</td>
                    <td>(shows &quot;Blocks P-EPIC&quot;)</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              Create the links from P-EPIC with link type &quot;Depends on&quot;. Open P-T1 and confirm it shows
              &quot;Blocks P-EPIC&quot;. If it does not, the link was created in the wrong direction; delete and
              redo.
            </p>
            <h4>Cases</h4>
            <div className="table-scroll" tabIndex={0}>
              <table className="case-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Steps</th>
                    <th>Expected (from original logic)</th>
                    <th>Actual</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>P1</td>
                    <td>As User A, move P-T1 to Done. Wait 3 minutes. Refresh P-EPIC.</td>
                    <td>
                      P-EPIC stays In Progress. Listener log for the P-T1 run: no warning, no error. (Script
                      exits at the child check.)
                    </td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>P2</td>
                    <td>
                      As User A, move P-T2 to Done. Note the time. Refresh P-EPIC every 30 s for up to 3
                      minutes.
                    </td>
                    <td>
                      P-EPIC moves to Done. Its history shows the transition by <strong>User A</strong>. No
                      warnings in the log. Record the delay between P-T2&apos;s and P-EPIC&apos;s history
                      timestamps.
                    </td>
                    <td>Delay: ___ s</td>
                  </tr>
                  <tr>
                    <td>P3</td>
                    <td>
                      Create Epic P3-EPIC, leave in <strong>To Do</strong>, link it Depends on new Task P3-T1.
                      Move P3-T1 to Done.
                    </td>
                    <td>
                      P3-EPIC stays To Do. Log:{" "}
                      <code>
                        There is no suitable dependent issue to transfer to &quot;In Progress&quot; status.
                      </code>
                    </td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>P4</td>
                    <td>
                      Create Epics P4-E1 and P4-E2, both In Progress, both Depends on new Task P4-T1. Move P4-T1
                      to Done.
                    </td>
                    <td>
                      Neither Epic moves. Log:{" "}
                      <code>
                        Unable to transition dependent issue &quot;&lt;one of the two keys&gt;&quot; to status
                        &quot;In Progress&quot;: there is a duplicate of this issue type
                      </code>
                    </td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>P5</td>
                    <td>
                      Create Epic P5-EPIC (In Progress), Task P5-T1 (To Do), Epic P5-OTHER (To Do). Link P5-EPIC
                      Depends on P5-T1 and Depends on P5-OTHER. Also add a default &quot;blocks&quot; link from
                      P5-EPIC to another To Do Task. Move P5-T1 to Done.
                    </td>
                    <td>
                      P5-EPIC moves to Done. P5-OTHER is ignored (not a Task) and the default &quot;blocks&quot;
                      link is ignored (different link type).
                    </td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>P6</td>
                    <td>
                      Repeat the P2 setup with fresh issues. This time User B moves the last child to Done.
                    </td>
                    <td>
                      Parent moves to Done, and its history shows the transition by <strong>User B</strong>, not
                      the app user. This confirms the Current User setting matches the original&apos;s
                      logged-in-user behaviour.
                    </td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>P7</td>
                    <td>
                      Repeat the P2 setup with three children. Move the last two to Done within a few seconds of
                      each other (two browser tabs).
                    </td>
                    <td>
                      Parent moves to Done once. One run may log{" "}
                      <code>Transition validation for &quot;&lt;key&gt;&quot; ... is not valid</code> because
                      the other run already moved it. Record whether that warning appeared. This is a known
                      Cloud-only difference (see notes.md).
                    </td>
                    <td></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <hr />
            <h3>2. Script V: child closure validator</h3>
            <h4>Install</h4>
            <ol>
              <li>Project settings (TEST) &gt; Workflows &gt; edit the workflow used by Epic.</li>
              <li>
                Select the transition into <strong>Done</strong> (in a simplified workflow this is usually the
                &quot;Done&quot; transition available from any status).
              </li>
              <li>
                Add a rule / validator: choose ScriptRunner&apos;s{" "}
                <strong>Validate details using a Jira Expression</strong> option [A6].
              </li>
              <li>
                Expression: paste the contents of{" "}
                <code>scripts/child-closure-validator/cloud.jira-expression</code>.
              </li>
              <li>
                Message to show when validation fails:{" "}
                <code>All &apos;Depends on&apos; child issues must be Done before this transition.</code>
              </li>
              <li>Save and publish the workflow.</li>
            </ol>
            <p>
              If the workflow editor does not offer validators on this workflow, copy the workflow (Settings
              &gt; Work items &gt; Workflows), add the validator to the copy, and assign the copy to TEST
              through its workflow scheme. Record which path you used: ________
            </p>
            <p>Disable listener P during this section.</p>
            <h4>Data and cases</h4>
            <div className="table-scroll" tabIndex={0}>
              <table className="case-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Steps</th>
                    <th>Expected (from original logic)</th>
                    <th>Actual</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>V1</td>
                    <td>
                      Epic V-EPIC (In Progress) Depends on Task V-T1 (To Do) and Task V-T2. Move V-T2 to Done
                      first (it has no outward links, so the validator passes for it). Then try to move V-EPIC
                      to Done.
                    </td>
                    <td>Transition blocked. The configured message is shown.</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>V2</td>
                    <td>Move V-T1 to Done. Try V-EPIC to Done again.</td>
                    <td>Transition succeeds.</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>V3</td>
                    <td>Task V3 with no links. Move to Done.</td>
                    <td>
                      Succeeds (original returns <code>true</code> when nothing matches).
                    </td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>V4</td>
                    <td>
                      Epic V4 Depends on an <strong>Epic</strong> in To Do, and has a default &quot;relates
                      to&quot; link to a Task in To Do. Move V4 to Done.
                    </td>
                    <td>Succeeds. Neither link matches (wrong child type; wrong link type).</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>V5</td>
                    <td>
                      Create Epic V5-P (To Do) that Depends on Task V5-T, so V5-T shows &quot;Blocks V5-P&quot;
                      and V5-P is not Done. Move <strong>V5-T</strong> to Done.
                    </td>
                    <td>Succeeds. From V5-T the link is inward, and only outward links count.</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>V6</td>
                    <td>
                      Epic V6 Depends on 15 Tasks, all Done (use bulk change to move them). Move V6 to Done.
                    </td>
                    <td>
                      Succeeds with no expression error. If you get an error about expensive operations or
                      complexity, record the exact text. That is the documented Jira expressions limit [A6][T1],
                      not a logic bug.
                    </td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>V7 (optional)</td>
                    <td>
                      Only if your site has issue security levels: make one child Task invisible to User B and
                      leave it in To Do. User B tries to move the parent to Done.
                    </td>
                    <td>
                      Original: blocked (Server API ignores the user&apos;s permissions). Cloud: record what
                      happens. A difference here goes in the results as a permission finding.
                    </td>
                    <td></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <hr />
            <h3>3. Script S: create sub-tasks listener</h3>
            <h4>Install</h4>
            <p>ScriptRunner &gt; Script Listeners &gt; Create Script Listener:</p>
            <ul>
              <li>
                Name: <code>Create IT sub-tasks (port)</code>
              </li>
              <li>
                On these events: <strong>Issue Created</strong>
              </li>
              <li>
                In these projects: <strong>TEST</strong>
              </li>
              <li>
                Run code as: <strong>ScriptRunner Add-On User</strong>
              </li>
              <li>
                Code: paste <code>scripts/create-subtasks-listener/cloud.groovy</code> and replace{" "}
                <code>customfield_11111</code> and <code>customfield_22222</code> with the Department and Lead
                IDs from step 0.5.
              </li>
            </ul>
            <p>
              Before S3, set the project&apos;s default assignee to the project lead (Project settings &gt;
              Details &gt; Default assignee), so S3 can show whether the explicit <code>assignee: null</code>{" "}
              matters.
            </p>
            <h4>Cases</h4>
            <div className="table-scroll" tabIndex={0}>
              <table className="case-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Steps</th>
                    <th>Expected (from original logic)</th>
                    <th>Actual</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>S1</td>
                    <td>
                      As User A, create Task S1: Department = <code>IT-service</code>, Assignee = User B, Lead =
                      User B. Wait up to 3 minutes, refresh.
                    </td>
                    <td>
                      Exactly 5 sub-tasks: <code>Title 1</code> ... <code>Title 5</code>. Each: Reporter = User
                      A, Assignee = User B, Lead = User B. Creator will be the ScriptRunner app user (known
                      difference; the original&apos;s creator was User A). Record the sub-task type name used.
                    </td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>S2</td>
                    <td>
                      Create Task S2 with Department = <code>Finance</code>. Create Task S2b with Department
                      empty.
                    </td>
                    <td>No sub-tasks on either. No errors in the log.</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>S3</td>
                    <td>
                      Create Task S3: Department = <code>IT-service</code>, Assignee = Unassigned, Lead empty.
                    </td>
                    <td>
                      5 sub-tasks, all <strong>Unassigned</strong> (not the project lead), Lead empty.
                    </td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>S4</td>
                    <td>
                      Create Task S4 with Department = <code>IT-service</code> and <code>Finance</code>.
                    </td>
                    <td>
                      5 sub-tasks (the value list contains <code>IT-service</code>).
                    </td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>S5</td>
                    <td>Count sub-tasks on S1 again after 5 minutes. Check the listener log.</td>
                    <td>
                      Still exactly 5. Six runs in the log for S1 (the parent and five sub-tasks), the five
                      sub-task runs ending at the sub-task guard with no writes.
                    </td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>S6</td>
                    <td>
                      Edit Task S2 and change Department to <code>IT-service</code>.
                    </td>
                    <td>
                      No sub-tasks. The listener is on Issue Created only. (Assumption: the original was
                      configured on Issue Created. Its event list is not in the published file.)
                    </td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>S7 (negative)</td>
                    <td>
                      Remove the Lead field from the sub-task type&apos;s create screen. Create Task S7 with
                      Department <code>IT-service</code>, Lead = User B. Put the field back afterwards.
                    </td>
                    <td>
                      Sub-task creation fails with HTTP 400 for each title, logged by the script. This is the
                      &quot;worked on Server because IssueManager ignores screens&quot; failure, captured on
                      purpose. Record the error body.
                    </td>
                    <td></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <hr />
            <h3>4. Script D: due date history scripted field</h3>
            <h4>Install</h4>
            <p>ScriptRunner &gt; Scripted Fields &gt; create a new custom scripted field:</p>
            <ul>
              <li>
                Name: <code>Due Date History</code>
              </li>
              <li>
                Return type: <strong>Text</strong>
              </li>
              <li>Projects / issue types: TEST, all issue types</li>
              <li>
                Code: paste <code>scripts/due-date-history-field/cloud.groovy</code>
              </li>
            </ul>
            <p>Make sure the field shows on the issue view for Tasks.</p>
            <h4>Cases</h4>
            <p>Use dates in the future so nothing else on the site reacts to them.</p>
            <div className="table-scroll" tabIndex={0}>
              <table className="case-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Steps</th>
                    <th>Expected (from original logic)</th>
                    <th>Actual</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>D1</td>
                    <td>Create Task D1 with no due date. Open it.</td>
                    <td>Field empty / not shown.</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>D2</td>
                    <td>Create Task D2 with due date 2027-01-10 set in the create dialog. Open it.</td>
                    <td>
                      Field empty. A value set at creation is not a change history item, on Server or Cloud. If
                      Cloud shows <code>2027-01-10</code>, record that as a difference. Also note the raw value
                      format if anything shows.
                    </td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>D3</td>
                    <td>
                      Create Task D3 with no due date. Edit due date to 2027-01-10. Then edit to 2027-01-20.
                      Refresh.
                    </td>
                    <td>
                      <code>2027-01-10, 2027-01-20</code>
                    </td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>D4</td>
                    <td>On D3, clear the due date. Refresh. Then set 2027-02-01. Refresh.</td>
                    <td>
                      After clearing: empty. After setting: <code>2027-01-10, 2027-01-20, , 2027-02-01</code>{" "}
                      (empty slot for the clear, same as the original&apos;s <code>StringUtils.join</code>{" "}
                      output).
                    </td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>D5</td>
                    <td>
                      Create Task D5, set due date via the list view or issue navigator inline edit (do not open
                      the issue). Add the <code>Due Date History</code> column to an issue navigator list for
                      TEST, if available.
                    </td>
                    <td>
                      Record what the list shows before and after opening D5. Expected in Cloud: may be stale
                      until viewed or updated [A4]. On Server it would be current.
                    </td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>D6</td>
                    <td>
                      Create Task D6 with no due date. In the Script Console run the snippet below (replace the
                      key). Open D6.
                    </td>
                    <td>
                      <code>2027-03-01, 2027-03-02, ..., 2027-03-21, ...</code> exactly 255 characters, ending
                      in <code>2027-03-21, ...</code>, and a truncation warning in the field&apos;s log. (Full
                      history would be 298 characters, over the Text limit [A5].)
                    </td>
                    <td></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>D6 helper:</p>
            <div className="code-block">
              <pre>
                <code className="language-groovy">
                  {
                    "(1..25).each { int i ->\n    put('/rest/api/3/issue/TEST-XX')\n        .header('Content-Type', 'application/json')\n        .body([fields: [duedate: String.format('2027-03-%02d', i)]])\n        .asString()\n}\n"
                  }
                </code>
              </pre>
            </div>
            <p>
              If D3&apos;s output does not look like <code>yyyy-MM-dd</code> dates (for example it shows a time
              or a different format), change the port to read <code>item[&apos;to&apos;]</code> in place of{" "}
              <code>item[&apos;toString&apos;]</code>, rerun D3 and D4, and record that as a finding.
            </p>
            <hr />
            <h3>5. Combined run</h3>
            <p>
              Enable P and V together and repeat P2 with fresh issues. Expected: the parent still moves to Done,
              because the validator passes when every Task child is Done. If the parent does not move and the
              log shows a failed transition, record the error body. Interaction between an async listener and a
              synchronous validator is worth seeing once.
            </p>
            <hr />
            <h3>6. Results to record</h3>
            <div className="table-scroll" tabIndex={0}>
              <table className="case-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Value</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Test date</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>ScriptRunner for Jira Cloud version</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>Sub-task type name on the site</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>Transition used by P (id / name)</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>P2 delay, child Done to parent Done</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>Cases passed / failed / not run</td>
                    <td></td>
                  </tr>
                  <tr>
                    <td>Any port changes made during testing</td>
                    <td></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              For every failed case, record: case ID, what happened, log output, and what changed in the code
              (if anything). Keep a record of any code changes.
            </p>
            <h3>7. Cleanup</h3>
            <p>
              When finished: disable both listeners and the scripted field, remove the validator from the
              workflow, and decide whether to keep the developer site. The ScriptRunner trial ends on its own;
              uninstall it if you do not plan to buy.
            </p>
          </details>
          <h2 id="credits">Original scripts and MIT licenses</h2>
          <ul>
            <li>
              <a href="https://github.com/DTs-dev/jira-groovy-scripts/blob/144a2b52a33bfc15c8526619f51471ad3d04962e/listeners/parent-issue-status-change-if-all-child-issues-are-closed.groovy">
                parent auto transition
              </a>
            </li>
            <li>
              <a href="https://github.com/DTs-dev/jira-groovy-scripts/blob/144a2b52a33bfc15c8526619f51471ad3d04962e/validators/check-for-closure-all-child-issue.groovy">
                child closure validator
              </a>
            </li>
            <li>
              <a href="https://github.com/DTs-dev/jira-groovy-scripts/blob/144a2b52a33bfc15c8526619f51471ad3d04962e/listeners/create-sub-tasks-by-summary-list-if-cf-value.groovy">
                create subtasks listener
              </a>
            </li>
            <li>
              <a href="https://github.com/xaviware/scriptrunner-snippets/blob/b38280310296534f47c082e34bc3e1f442e9ba98/data-center/script-fields/due-date-old-values.groovy">
                due date history field
              </a>
            </li>
          </ul>
          <h3>DTs-dev/jira-groovy-scripts</h3>
          <p>Parent auto-transition, child closure validator and sub-task creation</p>
          <p>MIT License</p>
          <p>Copyright (c) 2023 Dmitriy Tsyganok</p>
          <p>
            Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
            associated documentation files (the &quot;Software&quot;), to deal in the Software without
            restriction, including without limitation the rights to use, copy, modify, merge, publish,
            distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the
            Software is furnished to do so, subject to the following conditions:
          </p>
          <p>
            The above copyright notice and this permission notice shall be included in all copies or substantial
            portions of the Software.
          </p>
          <p>
            THE SOFTWARE IS PROVIDED &quot;AS IS&quot;, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,
            INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
            NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES
            OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
            CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
          </p>
          <h3>xaviware/scriptrunner-snippets</h3>
          <p>Due date history</p>
          <p>MIT License</p>
          <p>Copyright (c) 2025 Javier Orellana (XaviWare)</p>
          <p>
            Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
            associated documentation files (the &quot;Software&quot;), to deal in the Software without
            restriction, including without limitation the rights to use, copy, modify, merge, publish,
            distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the
            Software is furnished to do so, subject to the following conditions:
          </p>
          <p>
            The above copyright notice and this permission notice shall be included in all copies or substantial
            portions of the Software.
          </p>
          <p>
            THE SOFTWARE IS PROVIDED &quot;AS IS&quot;, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,
            INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
            NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES
            OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
            CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
          </p>
          <h2>References</h2>
          <ul>
            <li id="ref-A1">
              <a href="https://docs.adaptavist.com/sr4jc/latest/features/script-listeners">
                [A1] Script Listeners
              </a>
            </li>
            <li id="ref-A2">
              <a href="https://docs.adaptavist.com/sr4jc/latest/features/script-listeners/script-listener-behavior-change-on-forge-events/">
                [A2] Script listener behaviour change on Forge events
              </a>
            </li>
            <li id="ref-A4">
              <a href="https://docs.adaptavist.com/sr4jc/latest/features/scripted-fields">
                [A4] Scripted Fields
              </a>
            </li>
            <li id="ref-A5">
              <a href="https://docs.adaptavist.com/sr4jc/latest/features/scripted-fields/return-types">
                [A5] Scripted field return types
              </a>
            </li>
            <li id="ref-A6">
              <a href="https://docs.adaptavist.com/sr4jc/latest/features/workflow-rules/validate-details">
                [A6] Validate Details
              </a>
            </li>
            <li id="ref-A8">
              <a href="https://docs.adaptavist.com/sr4jc/latest/get-started/limitations">[A8] Limitations</a>
            </li>
            <li id="ref-A10">
              <a href="https://docs.adaptavist.com/sr4jc/latest/scriptrunner-migration-to-cloud/platform-differences-between-scriptrunner-for-jira-serverdc-and-jira-cloud">
                [A10] Platform differences between Server/DC and Cloud
              </a>
            </li>
            <li id="ref-A11">
              <a href="https://docs.adaptavist.com/sr4jc/latest/scriptrunner-migration-to-cloud/troubleshoot-scriptrunner-migration">
                [A11] Troubleshoot ScriptRunner migration
              </a>
            </li>
            <li id="ref-A12">
              <a href="https://docs.adaptavist.com/sr4jc/latest/scriptrunner-migration-to-cloud/feature-parity-and-script-alternatives">
                [A12] Feature parity and script alternatives
              </a>
            </li>
            <li id="ref-A14">
              <a href="https://docs.adaptavist.com/sr4jc/latest/scriptrunner-migration-to-cloud/migration-checklist">
                [A14] Migration checklist
              </a>
            </li>
            <li id="ref-A15">
              <a href="https://docs.adaptavist.com/sr4jc/latest/scriptrunner-migration-to-cloud/gdpr-migration">
                [A15] GDPR migration
              </a>
            </li>
            <li id="ref-A17">
              <a href="https://docs.adaptavist.com/sr4jc/latest/features/workflow-rules/perform-actions">
                [A17] Perform Actions
              </a>
            </li>
            <li id="ref-T1">
              <a href="https://developer.atlassian.com/cloud/jira/platform/jira-expressions-type-reference/">
                [T1] Jira expressions type reference
              </a>
            </li>
            <li id="ref-T2">
              <a href="https://developer.atlassian.com/cloud/jira/platform/deprecation-notice-user-privacy-api-migration-guide/">
                [T2] Deprecation notice and migration guide for user privacy API changes
              </a>
            </li>
            <li id="ref-T3">
              <a href="https://support.atlassian.com/migration/docs/download-the-id-mapping-report-after-a-jira-migration/">
                [T3] Download the ID mapping report after a Jira migration
              </a>
            </li>
          </ul>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
