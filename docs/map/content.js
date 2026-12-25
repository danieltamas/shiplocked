// Everything the map says. n(id, name, one-line, sentence, body): body.kids makes a level, anything else a detail page.
// Detail keys: how (ordered), stop, fail, open, code, art.
const n = (id, name, sub, lead, body = {}) => ({ id, name, sub, lead, ...body });

const people = n('people', 'People', 'Approve with one touch', 'People decide what reaches production. Their devices hold the only keys that can sign an order.', { kids: [
  n('roles', 'Roles', 'Who may do what', 'Four roles, written in a member list that an owner signs and every box checks.', { kids: [
    n('role-owner', 'Owner', 'Controls the project', 'Whoever ran the first setup and connected the box. An owner can add a second owner.', {
      how: ['Changes the box, the domain, permissions and members.', 'Can also do everything a maintainer can.', 'Holds the offline recovery key.'],
      stop: ['A stolen GitHub account taking over production: owning the repo does not make you an owner here.'],
      fail: ['Lost device: use the second enrolled key.', 'Lost every device: use the offline recovery key.'] }),
    n('role-maintainer', 'Maintainer', 'Deploys and sets secrets', 'A trusted teammate who can enter secret values but cannot change who has access.', {
      how: ['Prepares and approves deploys.', 'Sets or replaces secrets.', 'Cannot change the box, permissions or members.'],
      stop: ['One person quietly widening their own access.'] }),
    n('role-deployer', 'Deployer', 'Deploys only', 'Can ship an approved release, and never receives a secret, not even an encrypted one.', {
      how: ['Prepares a release.', 'Approves it with a touch on their own device.'],
      stop: ['Having to change shared passwords when the person leaves.'],
      fail: ['A deployer can still ship code that leaks secrets while it runs. For sensitive projects, allow only reviewed commits and ask for a second approval.'] }),
    n('role-agent', 'Agent', 'Prepares only', 'An AI agent gets its own identity, with less power than any person.', {
      how: ['Builds, tests and prepares a production release.', 'Deploys freely to preview.', 'Asks a person for anything else.'],
      stop: ['An agent approving its own work.'] }),
  ] }),
  n('signing-key', 'Signing key', 'Lives in your device', 'Each person has a key that is created on their device and cannot be copied out of it.', {
    how: ['Your device creates the key in its security chip.', 'Touch ID unlocks it for one signature.', 'On other systems, a hardware security key does the same job.', 'You enrol a second key as a spare.'],
    stop: ['Malware or an agent copying the key.', 'An approval without a person present.'],
    open: ['How the approval prompt shows what you are signing, so nobody can swap the request.'] }),
  n('invite', 'Invite someone', 'A code, matching words, a touch', 'The invite code only lets a person ask to join. An owner still confirms who they are.', { flow: 1, kids: [
    n('inv-code', 'Create a code', 'One use, 24 hours', 'The owner creates an invite for one role in one project.', {
      code: 'shiplocked invite ana --role deployer', how: ['The code works once.', 'It expires after 24 hours.', 'It is tied to one project and one role.'],
      stop: ['An old code found in a chat being used later.'] }),
    n('inv-accept', 'Accept', 'Key made on their device', 'The teammate accepts, and their own device creates their key.', {
      code: 'shiplocked accept K7QF-...', how: ['The device creates a new key pair.', 'Only the public half is sent.', 'The private half never leaves the device.'],
      stop: ['You ever having to send someone a password or key.'] }),
    n('inv-words', 'Match words', 'By call or in person', 'Both screens show the same three words when nobody has swapped the key on the way.', {
      code: 'river-copper-moon', how: ['Shiplocked turns the new public key into three words.', 'You compare them by call or in person.', 'Do not use the chat where you sent the code.'],
      stop: ['A thief who stole the code joining in place of your teammate.'],
      open: ['How many words are needed for enough strength.'] }),
    n('inv-touch', 'Owner touch', 'Signs a new list', 'Your touch signs a new member list that includes the teammate.', {
      how: ['The list gets a higher version number.', 'It is sent to every box of the project.', 'The teammate can now run shiplocked deploy.'],
      stop: ['The relay or GitHub adding someone: neither can sign the list.'] }),
  ] }),
  n('remove', 'Remove someone', 'Confirmed by every box', 'Removing a person is finished only when every box says it has the new list.', { flow: 1, kids: [
    n('rem-sign', 'Sign new list', 'Without that person', 'The owner signs a new member list.', { code: 'shiplocked remove ana', how: ['The list gets a higher version number.', 'Their waiting deploys are cancelled.'] }),
    n('rem-boxes', 'Boxes confirm', 'Offline ones shown', 'Each box answers with a signed confirmation.', {
      how: ['The command lists each box as confirmed or waiting.', 'A box that was offline must get the latest list before it accepts any order.'],
      fail: ['If the relay hides the new list, the missing confirmation shows it.'] }),
    n('rem-secrets', 'Secrets', 'Usually nothing to change', 'A deployer never had the secret values, so there is no shared password to replace.', {
      how: ['Change only the secrets that person entered themselves.'], fail: ['If they shipped suspicious code, change the secrets that service could read.'] }),
  ] }),
  n('github-role', 'GitHub', 'Can remove, never add', 'GitHub helps with convenience but holds no power over production.', {
    how: ['Shiplocked can suggest teammates from the repo.', 'Losing repo access can suspend a member.', 'Owners are warned, not suspended.', 'A GitHub button can prepare a release; a person still approves it.'],
    stop: ['A compromised workflow deploying by itself.', 'A GitHub problem locking out the owners.'] }),
] });

const agent = n('agent', 'Agent', 'Does the work, never sees secrets', 'Agents can do nearly all of the work. The limits are enforced by the box, not by instructions to the agent.', { kids: [
  n('agent-prepare', 'Prepare a release', 'Build, test, summarise', 'The agent runs the same command as you and stops where a person is needed.', {
    code: 'shiplocked deploy', how: ['Checks that everything is ready.', 'Builds the pushed commit and tests that it starts.', 'Sends you the summary to approve.', 'Continues after your touch: watches the deploy and reports.'] }),
  n('agent-preview', 'Deploy to preview', 'No approval needed', 'A separate copy of the service for trying changes.', {
    how: ['Uses test secrets and test data.', 'Has its own database and network.', 'Cannot reach production.'], stop: ['Experiments touching real customers.'] }),
  n('agent-request', 'Request a secret', 'By name only', 'The agent names what is missing. You supply the value.', {
    code: 'shiplocked secret request shop STRIPE_KEY', how: ['You get a request with the service and the secret name.', 'You paste the value and touch.', 'The agent learns only that it is now set.'], stop: ['Secrets ending up in a chat or an agent log.'] }),
  n('agent-blocked', 'What it cannot do', 'Refused by the box', 'These are refused even if someone tricks the agent.', {
    stop: ['Approving a production deploy.', 'Reading a secret value.', 'Changing its own limits.', 'Changing the target box, domain or members.', 'Reaching another service.'],
    fail: ['This holds only if agents have no general SSH or Docker access to production. That access must go.'] }),
  n('agent-risk', 'What can still go wrong', 'Code is still code', 'No system removes all risk. Shiplocked limits the damage, records it and makes recovery quick.', {
    how: ['An agent can write a bug that deletes data.', 'Code can misuse a secret while the app runs.', 'Data can leave through an address you allowed.'],
    stop: ['The damage spreading beyond one service.', 'A deploy without a record.'] }),
] });

const repo = n('repo', 'Repo', 'Says what the app needs', 'The repo describes the app. It never says where the app runs, and it never holds a secret.', { kids: [
  n('toml', 'shiplocked.toml', 'One small file', 'Shiplocked writes this file on the first deploy. You commit it.', { kids: [
    n('toml-name', 'Name', 'Which service this is', 'Links the repo to a service that Shiplocked already knows.', { code: 'name = "shop"', how: ['A teammate clones the repo and the CLI finds the right service.'], stop: ['A copied file giving access: the name is only a label, not a permission.'] }),
    n('toml-run', 'Port and health', 'How to know it is alive', 'Where the app listens and which page proves that it works.', { code: 'port = 3000\nhealth = "/robots.txt"', how: ['Used for the test start, the swap and the live check.'] }),
    n('toml-needs', 'Needs', 'Database, Redis', 'The app asks for a kind of service. The box creates and connects it.', { code: 'needs = ["postgres", "redis"]', how: ['Shiplocked creates a separate login for this app.', 'The connection details arrive as normal env vars.'] }),
    n('toml-secrets', 'Secret names', 'Names, never values', 'The list of secrets that must exist before a deploy can start.', { code: 'secrets = ["STRIPE_KEY", "NUXT_AUTH_SECRET"]', how: ['A missing one stops the deploy and is named.'], stop: ['An app starting with silently empty settings.'] }),
    n('toml-files', 'Files', 'What must survive a deploy', 'A named folder that stays when the container is replaced.', { code: 'volumes = ["uploads:/data/uploads"]', how: ['Shiplocked chooses the real place on the box.'], stop: ['A repo asking for any folder on the server, such as the system files.'] }),
    n('toml-allow', 'Allowed addresses', 'Everything else blocked', 'The outside services this app may contact.', { code: 'allow = ["api.stripe.com"]', how: ['A new address appears highlighted in the approval summary.', 'An owner must approve wider access.'], stop: ['Stolen data being sent to an unknown server.'] }),
  ] }),
  n('repo-code', 'Code and Dockerfile', 'How to build it', 'Normal project files. Shiplocked can create a Dockerfile for frameworks it knows.', {
    how: ['Shiplocked detects the framework, port and needs.', 'It reads .env.example for the secret names.', 'It asks you only for what it cannot find.'], open: ['Start with Nuxt and Node only. Promising any app is where simplicity would break.'] }),
  n('repo-commit', 'Pushed commit', 'Only what is on the branch', 'Shiplocked ships an exact commit from the release branch, never your unsaved files.', {
    how: ['The commit must be pushed.', 'You can allow only reviewed commits from main.'], stop: ['Something on one laptop reaching production without a trace.'] }),
] });

const cli = n('cli', 'Shiplocked CLI', 'The only tool you use', 'One command for everything. It asks once, remembers the answers in Shiplocked, and works the same for everyone.', { kids: [
  n('cli-setup', 'Setup', 'Once per account', 'Creates your key and connects your first box.', { code: 'shiplocked setup', how: ['Create your signing key.', 'Create the offline recovery key and store it somewhere safe.', 'Run the installer on a box and confirm its key.', 'Optionally connect your DNS provider.'] }),
  n('cli-deploy', 'Deploy', 'The everyday command', 'The whole release in one command. Nothing changes in production before your touch.', { flow: 1, kids: [
    n('dep-ask', 'Ask once', 'First time only', 'A new project has no target yet, so Shiplocked asks for it.', { code: 'Box?         > my-server\nDomain?      > shop.example\nSTRIPE_KEY?  > ********', how: ['The box, the domain and the secrets go to Shiplocked\'s store.', 'The app\'s needs go to shiplocked.toml.', 'Later deploys skip this step.'] }),
    n('dep-ready', 'Ready check', 'Before any work', 'Finds problems early, while nothing has changed.', { how: ['The commit is pushed.', 'The box is connected and has enough disk space.', 'Every named secret exists.', 'No other deploy of this service is running.'], fail: ['It names what is missing and stops.'] }),
    n('dep-build', 'Build and test', 'No production secrets', 'The builder makes the image and starts it once as a test.', { how: ['See Builder for each step.', 'The result is one exact image with a fingerprint.'] }),
    n('dep-summary', 'Summary', 'What you approve', 'A short, readable list of what will change.', { code: 'shop  9e06f23 -> my-server\ndatabase   1 new column\naccess     no change\nreplaces   41de75b', how: ['Shows the commit, the box and the database changes.', 'Highlights new permissions.', 'Flags migrations that delete or rename things.'], stop: ['Approving something you did not expect.'] }),
    n('dep-touch', 'One touch', 'Signs one order', 'Your touch signs an order that works once, for one image on one box.', { how: ['The order names the image, the box and the version it replaces.', 'It has an expiry time.', 'It can be used only once.'], stop: ['A stolen or repeated order.', 'An approval used for a different image.'] }),
    n('dep-watch', 'Watch', 'Live until finished', 'The CLI shows each step on the box and the final result.', { how: ['The box finishes or rolls back by itself if your connection drops.', 'The result is signed by the box.'] }),
  ] }),
  n('cli-secrets', 'Secrets', 'Write, never read', 'Secrets are encrypted on your device for one box. There is no command that shows a value.', { kids: [
    n('sec-set', 'Set', 'Paste and touch', 'Enter a value from an outside service.', { code: 'shiplocked secret set shop STRIPE_KEY', how: ['You paste into a hidden prompt.', 'Your device encrypts it for the target box.', 'It is also encrypted to the offline recovery key.', 'Your touch signs the change.'], stop: ['The value appearing in the command history.'] }),
    n('sec-generate', 'Generate', 'Seen by nobody', 'For passwords that no person needs to know.', { code: 'shiplocked secret generate shop AUTH_SECRET', how: ['The box creates a strong value.', 'It stays on the box and is given only to the service.'], open: ['How generated values reach the recovery copy.'] }),
    n('sec-import', 'Import', 'Move from Infisical', 'A one-time move for existing projects.', { code: 'shiplocked secret import shop --from infisical', how: ['You run it, not an agent.', 'Values are encrypted on your device straight away.', 'Shiplocked compares names, so nothing is forgotten.'] }),
    n('sec-replace', 'Replace', 'New value, new restart', 'Change a value without reading the old one.', { how: ['Set it again.', 'Shiplocked restarts the service safely.', 'The log records the name and the person, never the value.'] }),
  ] }),
  n('cli-verify', 'Verify', 'For auditors, offline', 'Checks the audit log without trusting the server that stored it.', { code: 'shiplocked verify shop.log', how: ['Checks every signature.', 'Checks that no record is missing or changed.'] }),
  n('cli-web', 'Web interface', 'Later, on your device', 'The same functions in a browser, served from your own computer first.', { how: ['Shows services, requests and history.', 'Encrypts secrets on your device.'], stop: ['A hacked website stealing what you paste.'], open: ['Whether teams also need a hosted, read-only page.'] }),
] });

const builder = n('builder', 'Builder', 'Holds no production secrets', 'Turns one commit into one image, in an isolated place that cannot reach production data.', { flow: 1, kids: [
  n('build-fetch', 'Fetch commit', 'Exact version', 'Gets the pushed commit named in the request.', { how: ['Read-only access to the repo.', 'Checks that the commit is on the allowed branch.'], stop: ['Building something different from what was reviewed.'] }),
  n('build-image', 'Build image', 'Isolated', 'Builds the container image from the Dockerfile.', { how: ['Starts clean, with limits on memory and time.', 'Package access tokens are lent to one build step and are not kept in the image.'], stop: ['Build code reading production secrets: they are not there.'], open: ['Where it runs by default: your build box, or an isolated area on the target box.'] }),
  n('build-boot', 'Test start', 'No network, no secrets', 'Starts the new image once to catch a broken build early.', { how: ['The app must get past loading its code.', 'It may stop at its own missing settings. That is expected.'], fail: ['The deploy stops. Production has not been touched.'] }),
  n('build-print', 'Fingerprint', 'Identifies the image', 'A short code calculated from the exact content of the image.', { code: 'sha256:7c1e...b04d', how: ['Any change to the image gives a different fingerprint.', 'Your approval names this fingerprint.', 'The box runs only an image that matches.'], stop: ['An image being swapped after you approve it.'] }),
  n('build-store', 'Store image', 'Ready for the box', 'Keeps the image until the box collects it, and the previous one for rollback.', { how: ['The box checks the fingerprint after download.'], open: ['Which image store to use for people who have none.'] }),
] });

const relay = n('relay', 'Relay', 'Carries, cannot read', 'A small meeting point. Boxes and CLIs both connect out to it, so nobody has to open a port or set up a private network.', { kids: [
  n('relay-out', 'Outgoing only', 'No open ports', 'The box starts the connection, like a browser visiting a website.', { how: ['The box connects over HTTPS and waits.', 'Orders come back over that same connection.', 'Works behind most firewalls without changes.'], stop: ['Attackers finding a deploy port to attack.'], fail: ['It covers deploys only. A service using a database on another box still needs a private network.'] }),
  n('relay-carries', 'What it carries', 'Sealed messages', 'Everything is signed, and secrets are encrypted for one box.', { how: ['Signed orders.', 'Encrypted secrets.', 'Signed member lists.', 'Signed results from the box.'], open: ['How much it may learn, such as service names and deploy times.'] }),
  n('relay-backup', 'Encrypted backup', 'A copy of the store', 'Keeps an encrypted copy of targets, secrets and history.', { how: ['A lost laptop loses nothing.', 'A lost box can be rebuilt with the recovery key.'], stop: ['The backup becoming a second place to steal secrets.'] }),
  n('relay-hacked', 'If it is hacked', 'Delay, not control', 'The design assumes that this could happen.', { how: ['It can delay or block deploys.', 'It can see that traffic happens.'], stop: ['Forging an order.', 'Reading a secret.', 'Adding a member.'], fail: ['Running services continue. Use SSH to deliver orders meanwhile.'] }),
  n('relay-ssh', 'SSH fallback', 'Same order, other road', 'If the relay is down, the CLI can hand the same signed order over SSH.', { how: ['Uses a shiplocked user without a shell.', 'It can only deliver an order or ask for status.', 'The signature is still checked.'], stop: ['A stolen SSH key deploying anything.'], open: ['Test this with Tailscale SSH, which skips the usual per-key restrictions.'] }),
] });

const gate = n('gate', 'Gate', 'Checks every order', 'The first thing an order meets. Every check must pass. An error counts as a refusal.', { flow: 1, kids: [
  n('gate-sign', 'Signature', 'Really from a person', 'Was this order signed by a known key?', { how: ['Checks the signature against the public key.', 'The box does this itself, without asking the relay.'], stop: ['Forged or altered orders.'] }),
  n('gate-member', 'Member list', 'Allowed to do this', 'Is that person allowed to do this, in this project?', { how: ['Uses the newest member list signed by an owner.', 'Checks the role.', 'Checks whether a second approval is required.'], stop: ['A removed teammate deploying.'] }),
  n('gate-target', 'Target', 'Meant for this box', 'Does the order name this box and this service?', { how: ['Compares both names with the box\'s own record.'], stop: ['A preview order being used on production.'] }),
  n('gate-once', 'Once and in time', 'Not old, not repeated', 'Has it expired, or been used before?', { how: ['The box remembers used order numbers.', 'It refuses expired orders.'], stop: ['Someone recording an order and sending it again.'] }),
  n('gate-replaces', 'Replaces', 'Nobody deployed first', 'Is the version it replaces still the one that runs?', { how: ['Each order names the version you saw when you approved.'], stop: ['Two teammates overwriting each other.'], fail: ['The order is refused. Prepare and approve again.'] }),
] });

const ops = n('ops', 'Operations', 'A short fixed list', 'The box can do these things and nothing else. It never runs a script or compose file from the repo.', { flow: 1, kids: [
  n('op-image', 'Get image', 'Match fingerprint', 'Downloads the approved image.', { how: ['Checks that the fingerprint matches the order.'], fail: ['Stops. The old version keeps running.'] }),
  n('op-prepare', 'Prepare', 'Database, network, files', 'Creates what the service needs, if it does not exist yet.', { how: ['A database and a login for this service only.', 'Redis access and its own private network.', 'A folder for its files.'], stop: ['One service reading the data of another.'] }),
  n('op-backup', 'Back up', 'Before every migration', 'Saves the database before it changes.', { how: ['Runs only when the release has a migration.', 'Checks that the backup is readable.'], fail: ['No backup, no migration.'], open: ['Large databases: a full copy may take too long, so a snapshot may be needed.'] }),
  n('op-migrate', 'Migrate', 'Old version still serves', 'Updates the database structure.', { how: ['Runs with a login that only migrations use.', 'The old version keeps serving visitors.'], fail: ['Stops before the swap.', 'A migration that deletes or renames things needs a separate approval, because the old version may not work afterwards.'] }),
  n('op-swap', 'Swap', 'New one takes over', 'Starts the new version and moves visitors to it when it is healthy.', { how: ['Start the new container.', 'Wait for its health check.', 'Send visitors to it.', 'Stop the old one, but keep its image.'] }),
  n('op-domain', 'Domain', 'Web entry and DNS', 'Connects the service to its address.', { how: ['Creates the nginx entry.', 'Updates DNS if you connected a provider.', 'Works with a Cloudflare tunnel.'], fail: ['No provider connected: it prints the DNS record for you to add.'] }),
  n('op-check', 'Check live', 'Or go back', 'Opens the real address, as a visitor would.', { how: ['Retries for a short time.', 'Success: the release is done.'], fail: ['Failure: visitors go back to the old version.', 'Going back restores the app, not the data. That is why the backup exists.'] }),
] });

const vault = n('vault', 'Secret vault', 'Only this box can open it', 'Keeps secrets encrypted on disk and opens them only in memory.', { flow: 1, kids: [
  n('vault-key', 'Box key', 'Made here, stays here', 'Each box creates its own key when you connect it.', { how: ['Protected by the security chip where the box has one.', 'Secrets are encrypted for this key only.'], fail: ['Without a security chip, the key is a root-only file, which is weaker.'] }),
  n('vault-open', 'Open in memory', 'Never on disk', 'Secrets are opened when a service starts.', { how: ['Only the names listed for that service are opened.', 'The opened copy lives in memory.'], stop: ['A stolen disk or backup revealing secrets.'] }),
  n('vault-launch', 'Launcher', 'Hands them to the app', 'A tiny program that starts first inside the container.', { how: ['Receives the secrets from the vault.', 'Starts your app with normal env vars.', 'Your code does not change.'], stop: ['Secrets showing in the image or container settings.'], fail: ['A missing secret stops the start and is named.'] }),
  n('vault-reboot', 'After a reboot', 'Starts by itself', 'The box can restart every service without you.', { how: ['Opens its own encrypted copy.', 'Needs no login and no relay.'], stop: ['A service that stays down because a login token expired.'] }),
  n('vault-lost', 'Box lost', 'Recovery key', 'How to continue if the server is gone.', { how: ['Connect a new box.', 'Use the offline recovery key.', 'Encrypt the secrets again for the new box.', 'Restore data from its own backup, kept elsewhere.'] }),
] });

const service = n('service', 'Your service', 'Sealed container', 'The app runs in a container with strict defaults that a repo cannot switch off.', { kids: [
  n('svc-user', 'No root', 'No extra powers', 'The app runs as a normal user.', { how: ['All special system powers are removed.', 'It cannot gain new ones later.'], stop: ['A small bug becoming control of the server.'] }),
  n('svc-files', 'Read-only files', 'Except named folders', 'The app cannot change its own code.', { how: ['Only its declared folders and temporary space are writable.'], stop: ['An attacker leaving a hidden program behind.'] }),
  n('svc-limits', 'Limits', 'Memory, CPU, processes', 'One service cannot use up the whole box.', { how: ['Each has a maximum for memory, CPU and processes.', 'It restarts by itself after a crash.'] }),
  n('svc-out', 'Outgoing blocked', 'Only allowed addresses', 'The app may contact its own database and the addresses you approved.', { how: ['Everything else is refused and recorded.'], stop: ['Most ways of sending stolen data out.'], fail: ['Data can still leave through an approved address.'] }),
  n('svc-net', 'Own network', 'Neighbours are invisible', 'Each service has a private network with only what it needs.', { how: ['The web entry can reach the app.', 'The app can reach its own data.', 'Other services cannot.'] }),
  n('svc-kernel', 'Extra isolation', 'For risky services', 'Plain containers share the core of the server\'s system. A stronger layer can sit between.', { how: ['Use gVisor with Docker for services that need it.'], stop: ['Many ways of escaping a container.'], open: ['Which services need it, and what it costs in speed.'] }),
] });

const box = n('box', 'Box', 'The only place secrets open', 'Your server. A small Shiplocked program with a fixed list of actions does the work, so containers never control Docker.', {
  kids: [gate, ops, n('receipt', 'Signed result', 'Written here first', 'The box signs what happened, whether it worked or not.', {
    how: ['Records the order, the image, the time and the result.', 'Gives each record the next number.', 'Writes it on the box first, then sends it to the audit log.'], stop: ['A failed or refused deploy disappearing quietly.'], fail: ['If the log is unreachable, deploys still work and the record is sent later.'] }),
  vault, service, n('data', 'Data', 'Shared engine, separate logins', 'Postgres and Redis run once per box. Each service sees only its own part.', { kids: [
    n('data-pg', 'Postgres', 'Own database', 'One database and login for each service.', { how: ['The password is generated on the box.', 'A separate login runs migrations.', 'In version one, the database is on the same box as the app.'], stop: ['One hacked app reading every database.'] }),
    n('data-redis', 'Redis', 'Own login and keys', 'A separate login limited to this service\'s keys.', { how: ['The login accepts only keys with this service\'s prefix.'] }),
    n('data-files', 'Files', 'Survive every deploy', 'Uploads and other lasting files.', { how: ['Stored outside the container.', 'Mounted only into this service.'] }),
    n('data-backups', 'Backups', 'Kept somewhere else', 'A copy on the same box does not help if the box is lost.', { how: ['Encrypted before they leave the box.', 'Restores are tested, not assumed.'], open: ['Where copies go, and how long to keep them.'] }),
  ] })],
  wide: [[1, 1], [2, 1], [3, 1], [1, 2], [2, 2], [3, 2]], tall: [[1, 1], [1, 2], [1, 3], [2, 1], [2, 2], [2, 3]],
  edges: [['gate', 'ops', 'valid order'], ['ops', 'receipt', 'result'], ['ops', 'service', 'starts'], ['vault', 'service', 'env vars'], ['service', 'data', 'own login']] });

const audit = n('audit', 'Audit log', 'Proof of who did what', 'A record that cannot be changed without it showing, even by the person who runs the server.', { kids: [
  n('log-records', 'Two records', 'Approval and result', 'Every deploy leaves the signed approval and the box\'s signed result.', { how: ['An approval without a result is visible.', 'Members, secrets and refusals are recorded too.'], stop: ['Secret values or personal data in the log: it stores names, fingerprints and IDs only.'] }),
  n('log-in', 'Is it in the log?', 'Inclusion proof', 'A few fingerprints prove that one deploy is in the log, without showing the others.', { art: 'in', how: ['Each record gets a fingerprint.', 'Pairs are combined until one remains: the root.', 'To check one record, you need only a few neighbours along the blue path.'] }),
  n('log-grow', 'Was it rewritten?', 'Consistency proof', 'Proves that today\'s log only adds to yesterday\'s.', { art: 'grow', how: ['Yesterday\'s root must still fit inside today\'s tree.', 'If an old record changed, it does not fit.'], stop: ['Someone showing a clean but rewritten history.'] }),
  n('log-count', 'Record numbers', 'Gaps are visible', 'Each box numbers its records in order.', { how: ['41, 42, 44: record 43 is missing.'], stop: ['A record being left out before it reaches the log.'], fail: ['A box fully controlled by an attacker can still lie about itself.'] }),
  n('log-publish', 'Published root', 'Kept outside', 'The signed root is regularly copied somewhere the company does not control.', { how: ['For example a timestamp service, your auditor, or a public blockchain.', 'Only one fingerprint is published.'], stop: ['The operator showing different histories to different people.'], open: ['Which place to use by default.'] }),
] });

const root = n('map', 'Shiplocked', '', '', { kids: [people, agent, repo, cli, builder, relay, audit, box],
  wide: [[1, 1], [1, 2], [1, 3], [2, 1, 1, 2], [2, 3, 2, 1], [3, 1], [3, 2], [4, 1, 1, 3]],
  tall: [[1, 1, 2, 1], [3, 1, 2, 1], [5, 1, 2, 1], [1, 2, 4, 1], [4, 3, 3, 1], [1, 3, 3, 1], [1, 5, 6, 1], [1, 4, 6, 1]],
  edges: [['people', 'cli', 'touch'], ['agent', 'cli', 'prepares'], ['repo', 'builder', 'commit'], ['cli', 'builder', 'build this'], ['cli', 'relay', 'signed order'], ['relay', 'box', 'collected'], ['builder', 'box', 'image'], ['box', 'audit', 'result']] });

// Steps: [text, node to look inside, edge "from>to" (either direction) or null]
const stories = [
  ['Deploy', [
    ['An agent or a person runs shiplocked deploy. Nothing in production changes yet.', 'cli-deploy', 'agent>cli'],
    ['The CLI asks for a build of one pushed commit.', 'dep-ready', 'cli>builder'],
    ['The builder fetches exactly that commit from the repo.', 'build-fetch', 'repo>builder'],
    ['It builds the image and starts it once as a test, without production secrets.', 'build-boot', null, 'builder'],
    ['The image fingerprint comes back and appears in a short summary.', 'dep-summary', 'builder>cli'],
    ['You read the summary and touch once. That signs one order for that image on that box.', 'dep-touch', 'people>cli'],
    ['The signed order goes to the relay, which cannot change it.', 'relay-carries', 'cli>relay'],
    ['The box collects it over its own outgoing connection.', 'relay-out', 'relay>box'],
    ['The gate checks the signature, the person, the target and the expiry.', 'gate', null, 'box'],
    ['The box downloads the image and checks that the fingerprint matches.', 'op-image', 'builder>box'],
    ['It backs up, migrates, swaps and checks the live address. If that fails, visitors go back to the old version.', 'ops', null, 'box'],
    ['The box signs the result and adds it to the audit log.', 'log-records', 'box>audit'],
  ]],
  ['Add a secret', [
    ['An agent finds that STRIPE_KEY is missing and asks for it by name.', 'agent-request', 'agent>cli'],
    ['You paste the value into a hidden prompt and touch.', 'sec-set', 'people>cli'],
    ['Your device encrypts it for one box, then sends it to the relay.', 'relay-carries', 'cli>relay'],
    ['The box collects it. The relay never had a readable copy.', 'relay-out', 'relay>box'],
    ['The vault opens it in memory and gives it to the service as a normal env var.', 'vault', null, 'box'],
    ['The log records the name and the person, never the value.', 'log-records', 'box>audit'],
  ]],
  ['Invite a teammate', [
    ['An owner creates a one-use code, and the teammate accepts it on their own device.', 'invite', null, 'people'],
    ['You compare three words with them, then touch to sign the new member list.', 'inv-words', 'people>cli'],
    ['The signed list travels through the relay, which cannot add names.', 'relay-carries', 'cli>relay'],
    ['The box stores the list. The teammate can now deploy, but never received a secret.', 'gate-member', 'relay>box'],
  ]],
  ['Remove a teammate', [
    ['An owner signs a new member list without that person.', 'rem-sign', 'people>cli'],
    ['The list is sent to every box, and their waiting deploys are cancelled.', 'rem-sign', 'cli>relay'],
    ['Each box installs the list and refuses that person from now on.', 'gate-member', 'relay>box'],
    ['Each box confirms. The command succeeds only when all have answered.', 'rem-boxes', 'box>relay'],
    ['The confirmation reaches you, and the change is in the log.', 'rem-boxes', 'relay>cli'],
  ]],
  ['Failed deploy', [
    ['The new version runs, but the live address does not answer correctly.', 'op-check', null, 'box'],
    ['The box sends visitors back to the old version. It needs no help from you.', 'op-swap', null, 'box'],
    ['It signs the failure and adds it to the audit log.', 'receipt', 'box>audit'],
    ['The result travels back through the relay.', 'relay-carries', 'box>relay'],
    ['You and the agent see which step failed. The data has a backup from before the migration.', 'op-backup', 'relay>cli'],
  ]],
  ['Server reboot', [
    ['The box starts again. Nobody has to log in.', 'vault-reboot', null, 'box'],
    ['The vault opens the box\'s own encrypted copy of the secrets, in memory.', 'vault-open', null, 'box'],
    ['The launcher starts each service with its env vars, and the box is back.', 'vault-launch', null, 'box'],
    ['The box reconnects to the relay and gets the newest member list before it accepts orders.', 'gate-member', 'relay>box'],
  ]],
];
