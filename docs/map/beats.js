// What happens inside each story step, in order. One entry per step of `stories` in content.js:
// [what is moving, title of the data, data lines, actions]. An action is [object, text, data lines it reads or writes].
// A line appears with the first action that names it. A title starting with "=" shows all its lines from the start.
const inside = [
  [ // Deploy
    ['command', 'Where shop runs', ['service    shop', 'box        my-server', 'domain     shop.example'], [
      ['agent-prepare', 'The agent runs shiplocked deploy in the project folder. A person would run the same command.', []],
      ['toml-name', 'The CLI reads the service name from shiplocked.toml.', [0]],
      ['dep-ask', 'It looks up the target that an owner signed earlier. If there is none, only a person can fill it in.', [1, 2]]]],
    ['build request', 'Ready check', ['commit     9e06f23 pushed', 'disk       41 GB free', 'secrets    2 of 2 set', 'lock       taken by this deploy'], [
      ['dep-ready', 'The CLI checks that the commit is on the pushed release branch.', [0]],
      ['dep-ready', 'It asks the box for free disk space and for the names of the secrets that are set. No values are sent.', [1, 2]],
      ['dep-ready', 'It takes the lock for shop, so nobody else can deploy it at the same time.', [3]],
      ['dep-build', 'It sends the builder only the repo address and the commit ID.', []]]],
    ['source code', 'Fetched source', ['asked for  9e06f23', 'received   9e06f23', 'result     same commit'], [
      ['repo-commit', 'The builder asks the repo for that one commit, with read-only access.', [0]],
      ['build-fetch', 'It unpacks the files into an empty workspace.', [1]],
      ['build-fetch', 'It calculates the commit ID again and compares. A difference stops the build.', [2]]]],
    ['image', 'Build record', ['steps      14 of 14', 'token      lent to 1 step, not kept', 'test start code loaded', 'image      sha256:7c1e...b04d'], [
      ['build-image', 'The builder runs the Dockerfile step by step, in a container with memory and time limits.', [0]],
      ['build-image', 'The package token exists only while the install step runs. It is not saved in the image.', [1]],
      ['build-boot', 'It starts the image with no network and no secrets. The app must get past loading its own code.', [2]],
      ['build-print', 'It calculates a fingerprint from every byte of the image.', [3]],
      ['build-store', 'The image waits in the store under that fingerprint.', []]]],
    ['summary', 'Summary to approve', ['deploy     shop 9e06f23', 'image      sha256:7c1e...b04d', 'replaces   sha256:41de...9a02', 'database   add 1 column', 'access     no change'], [
      ['dep-build', 'The builder returns the fingerprint and the list of migrations.', [0, 1]],
      ['dep-summary', 'The CLI asks the box which version runs now.', [2]],
      ['dep-summary', 'It reads the new migrations. Deleting or renaming would need a separate approval.', [3]],
      ['dep-summary', 'It compares shiplocked.toml with the approved version. New access would be highlighted here.', [4]]]],
    ['order', 'The order', ['order      8f21, use once', 'service    shop on my-server', 'image      sha256:7c1e...b04d', 'replaces   sha256:41de...9a02', 'expires    in 10 minutes', 'signer     owner key 1', 'signature  3045...a7e1'], [
      ['dep-summary', 'You read the summary.', []],
      ['dep-touch', 'The CLI writes the order. It names exactly what you saw.', [0, 1, 2, 3, 4]],
      ['signing-key', 'Your touch unlocks the key inside the security chip, for one signature.', [5]],
      ['signing-key', 'The chip signs the fingerprint of the order. The private key never leaves the chip.', [6]],
      ['dep-touch', 'The signature is attached. Changing any line above would now break it.', []]]],
    ['signed order', 'What the relay sees', ['to         my-server', 'size       612 bytes', 'content    signed, cannot be changed'], [
      ['relay-out', 'The CLI opens a normal HTTPS connection to the relay.', []],
      ['relay-carries', 'It hands over the signed order. The relay needs only the name of the box to deliver it.', [0, 1]],
      ['relay-hacked', 'If a hacked relay changes one byte, the box will refuse the order at the first door.', [2]]]],
    ['signed order', 'The connection', ['opened by  my-server', 'direction  outgoing, port 443', 'open ports none for deploys', 'delivery   confirmed'], [
      ['relay-out', 'The box had already opened a connection to the relay and is waiting on it.', [0, 1]],
      ['relay-out', 'The order comes back over that same connection. Nobody can connect in.', [2]],
      ['relay-carries', 'The box confirms that it has the order, and the relay marks it as delivered.', [3]]]],
    ['signed order', '=The order, line by line', ['order      8f21, use once', 'service    shop on my-server', 'image      sha256:7c1e...b04d', 'replaces   sha256:41de...9a02', 'expires    in 10 minutes', 'signer     owner key 1', 'signature  3045...a7e1'], [
      ['gate-sign', 'Door 1: the box checks the signature with the signer\'s public key. The order is exactly what was signed, so the door opens.', [6]],
      ['gate-member', 'Door 2: it finds that key in the newest member list, signed by an owner. The role may deploy shop.', [5]],
      ['gate-target', 'Door 3: it compares the service and box with its own record.', [1]],
      ['gate-once', 'Door 4: order 8f21 was never used here and has not expired. The box marks it as used before doing anything else.', [0, 4]],
      ['gate-replaces', 'Door 5: the version it replaces is still the one running. If any door stays shut, the order is refused and logged.', [3]]]],
    ['image', 'Image check', ['order says sha256:7c1e...b04d', 'layers     3 new, 9 already here', 'calculated sha256:7c1e...b04d', 'result     same image'], [
      ['build-store', 'The box asks the store for the fingerprint in the order. It never asks for "latest".', [0]],
      ['op-image', 'It downloads only the layers that it does not have yet.', [1]],
      ['op-image', 'It calculates the fingerprint itself and compares. A difference deletes the download and stops.', [2, 3]]]],
    ['new version', 'On the box', ['prepare    nothing missing', 'backup     shop.dump, readable', 'migration  1 applied', 'secrets    2 given in memory', 'health     200 on /robots.txt', 'visitors   moved to 9e06f23', 'live check 200 on shop.example'], [
      ['op-prepare', 'It checks the database, login, network and folders, and creates only what is missing.', [0]],
      ['op-backup', 'It copies the database and checks that the copy can be read. Without a good backup, it stops here.', [1]],
      ['op-migrate', 'A login used only for migrations adds the column. The old version keeps serving visitors.', [2]],
      ['vault-open', 'The vault opens the two named secrets in memory.', []],
      ['vault-launch', 'The launcher starts the new container and gives the app its secrets as env vars.', [3]],
      ['op-swap', 'The box asks the new version for its health page until it answers. The old one is still live.', [4]],
      ['op-swap', 'It points nginx at the new container, then stops the old one and keeps its image.', [5]],
      ['op-check', 'It opens the real address, as a visitor would. Failure here sends visitors back to the old version.', [6]]]],
    ['signed result', 'Record 43', ['number     43', 'order      8f21', 'result     success', 'previous   fingerprint of record 42', 'signature  box key', 'root       b7f0...2c'], [
      ['receipt', 'The box writes the result on its own disk first, with the next number.', [0, 1, 2]],
      ['receipt', 'It adds the fingerprint of the previous record and signs. A missing record would leave a gap.', [3, 4]],
      ['log-records', 'The log stores your signed approval next to the box\'s signed result.', []],
      ['log-in', 'The new record is added to the tree. Only the fingerprints on its path to the root are calculated again.', [5]],
      ['log-publish', 'At the next interval, the signed root is copied to a place outside the company.', []]]],
  ],
  [ // Add a secret
    ['request', 'Secret request', ['service    shop', 'name       STRIPE_KEY', 'status     missing', 'asked by   agent'], [
      ['toml-secrets', 'The CLI compares the names in shiplocked.toml with the names set on the box.', [0, 1, 2]],
      ['agent-request', 'The agent files a request with the name. It has no way to enter a value.', [3]]]],
    ['secret value', 'On your device only', ['name       STRIPE_KEY', 'value      hidden while you paste', 'box key    my-server, checked', 'sealed     for the box', 'copy       for the recovery key', 'signature  yours'], [
      ['sec-set', 'You paste the value into a hidden prompt. It does not enter the command history.', [0, 1]],
      ['sec-set', 'Your device checks the box\'s public key, which an owner signed when connecting the box.', [2]],
      ['sec-set', 'It encrypts the value twice: once for the box, once for the offline recovery key.', [3, 4]],
      ['signing-key', 'Your touch signs the encrypted package. The readable value is then wiped from memory.', [5]]]],
    ['encrypted secret', 'What the relay stores', ['to         my-server', 'name       STRIPE_KEY', 'value      9b2f...encrypted...e0'], [
      ['relay-carries', 'The CLI sends only the encrypted package.', [0, 1, 2]],
      ['relay-backup', 'The relay keeps an encrypted copy as a backup. It has no key that opens it.', []]]],
    ['encrypted secret', 'Checks on the box', ['signature  valid', 'role       may set secrets', 'target     my-server', 'number     not used before'], [
      ['relay-out', 'The box receives the package over its own outgoing connection.', []],
      ['gate-sign', 'It checks the signature.', [0]],
      ['gate-member', 'It checks that this person may set secrets. A deployer would be refused here.', [1]],
      ['gate-target', 'It checks that the package is meant for this box.', [2]],
      ['gate-once', 'It checks that this is not an old package being sent again.', [3]]]],
    ['secret', 'Inside the vault', ['on disk    encrypted', 'opened by  box key', 'in memory  for shop only', 'env var    STRIPE_KEY'], [
      ['vault-key', 'The box key, protected by the security chip where there is one, unlocks the package.', [0, 1]],
      ['vault-open', 'The value is opened in memory. The disk keeps only the encrypted version.', [2]],
      ['vault-launch', 'The launcher restarts the service and hands the value to the app as an env var.', [3]],
      ['svc-user', 'The app reads it as usual. Other services cannot see it.', []]]],
    ['signed record', 'Record 44', ['number     44', 'action     set STRIPE_KEY', 'person     owner key 1', 'value      never recorded'], [
      ['receipt', 'The box records which name was set and who signed it.', [0, 1, 2]],
      ['log-records', 'The record goes to the log. Neither the value nor its fingerprint is included.', [3]]]],
  ],
  [ // Invite a teammate
    ['invite', 'Invite', ['project    shop', 'role       deployer', 'code       K7QF-..., one use', 'expires    in 24 hours', 'their key  created on their device'], [
      ['inv-code', 'You create an invite for one project and one role.', [0, 1, 2, 3]],
      ['inv-accept', 'Your teammate enters the code. Their device creates a key pair.', [4]],
      ['inv-accept', 'Only the public half is sent, together with proof that they had the code.', []]]],
    ['their public key', 'Same key on both sides?', ['your screen   river-copper-moon', 'their screen  river-copper-moon', 'result        same key', 'list          version 8, signed'], [
      ['inv-words', 'Both devices turn the public key into three words.', [0, 1]],
      ['inv-words', 'You compare them by call. A swapped key would give different words.', [2]],
      ['inv-touch', 'Your touch signs member list version 8, which now includes their public key.', [3]]]],
    ['member list', 'Member list', ['project    shop', 'version    8', 'added      1 deployer', 'signature  owner key 1'], [
      ['relay-carries', 'The signed list goes to the relay.', [0, 1, 2]],
      ['relay-hacked', 'The relay could delay it, but adding a name would break your signature.', [3]]]],
    ['member list', 'On the box', ['signature  from an owner', 'version    8 follows 7', 'stored     yes', 'deployer   may deploy shop'], [
      ['gate-sign', 'The box checks that an owner signed the list.', [0]],
      ['gate-member', 'It accepts only a higher version, so an old list cannot come back. Then it stores the list.', [1, 2]],
      ['role-deployer', 'Your teammate can now approve deploys with their own touch. No secret was sent to them.', [3]]]],
  ],
  [ // Remove a teammate
    ['member list', 'New member list', ['version    9', 'removed    1 deployer', 'signature  owner key 1'], [
      ['rem-sign', 'You run shiplocked remove. The CLI writes a list without that person.', [0, 1]],
      ['signing-key', 'Your touch signs it.', [2]]]],
    ['member list', 'Sending', ['boxes      2', 'cancelled  1 waiting order'], [
      ['relay-carries', 'The relay sends the new list to every box of the project.', [0]],
      ['relay-carries', 'Orders from that person that have not started are cancelled.', [1]]]],
    ['member list', 'On the box', ['signature  from an owner', 'version    9 follows 8', 'their key  refused from now on'], [
      ['gate-sign', 'Each box checks the owner\'s signature.', [0]],
      ['gate-member', 'It replaces list 8 with list 9. An order signed by the removed key now stops at this door.', [1, 2]]]],
    ['confirmation', 'Confirmations', ['my-server  has list 9, signed', 'box-two    waiting, offline'], [
      ['rem-boxes', 'Each box signs a confirmation that names the list version.', [0]],
      ['rem-boxes', 'A box that is offline shows as waiting. It must get list 9 before it accepts any order.', [1]]]],
    ['confirmation', 'Finished', ['my-server  confirmed', 'box-two    confirmed', 'log        recorded'], [
      ['rem-boxes', 'The CLI checks each box\'s signature. It reports success only when all have confirmed.', [0, 1]],
      ['rem-secrets', 'It lists any secrets that person entered, because those values should be changed.', []],
      ['log-records', 'The removal is in the audit log, with your signature.', [2]]]],
  ],
  [ // Failed deploy
    ['live check', 'Live check', ['try 1      502', 'try 2      502', 'try 3      502', 'decision   go back'], [
      ['op-check', 'The box opens the real address and gets an error.', [0]],
      ['op-check', 'It tries again for a short time, in case the app is still starting.', [1, 2]],
      ['op-check', 'The limit is reached, so it decides to go back by itself.', [3]]]],
    ['old version', 'Going back', ['image      sha256:41de...9a02, kept', 'health     200', 'visitors   moved back', 'data       still migrated'], [
      ['op-swap', 'The previous image is still on the box. The box starts it again and waits for its health page.', [0, 1]],
      ['op-swap', 'It points nginx back to it and stops the failed version.', [2]],
      ['op-migrate', 'The new column stays. That is safe, because the old version can ignore it.', [3]]]],
    ['signed result', 'Record 45', ['number     45', 'result     failed at live check', 'running    41de...9a02', 'signature  box key'], [
      ['receipt', 'The box records the failed step and which version now runs.', [0, 1, 2]],
      ['receipt', 'It signs the failure exactly as it would sign a success.', [3]],
      ['log-records', 'The approval and the failure are both in the log.', []]]],
    ['signed result', 'What travels back', ['result     failed at live check', 'app log    last 80 lines, cleaned'], [
      ['relay-carries', 'The signed result goes back over the box\'s own connection.', [0]],
      ['relay-out', 'Known secret values are removed from the app\'s last log lines before they leave the box.', [1]]]],
    ['signed result', 'What you see', ['failed     live check, 502', 'running    previous version', 'backup     shop.dump, before migration'], [
      ['dep-watch', 'The CLI checks the box\'s signature and shows the step that failed.', [0, 1]],
      ['op-backup', 'The backup is there if the data itself must be restored. Only a person can start that.', [2]],
      ['agent-prepare', 'The agent reads the cleaned log and can prepare a fix, which again needs your approval.', []]]],
  ],
  [ // Server reboot
    ['start', 'Starting', ['login      not needed', 'relay      not needed yet', 'box key    ready'], [
      ['vault-reboot', 'The system starts the Shiplocked program before any service.', [0, 1]],
      ['vault-key', 'The box key becomes available on this machine only.', [2]]]],
    ['secrets', 'Opening the vault', ['on disk    2 encrypted secrets', 'in memory  2 opened', 'readable by the vault only'], [
      ['vault-open', 'The vault reads its own encrypted copy from disk.', [0]],
      ['vault-open', 'It opens the values in memory. Nothing readable is written back to disk.', [1, 2]]]],
    ['services', 'Services', ['postgres   ready', 'shop       2 secrets given', 'health     200'], [
      ['data-pg', 'The database starts first, and the box waits until it answers.', [0]],
      ['vault-launch', 'The launcher starts the same image as before, with its env vars.', [1]],
      ['svc-net', 'The service rejoins its own private network and passes its health check.', [2]]]],
    ['member list', 'Back online', ['connection opened by the box', 'list       version 9 is newest', 'orders     accepted again'], [
      ['relay-out', 'The box opens its connection to the relay again.', [0]],
      ['gate-member', 'It asks for the newest member list before it accepts any order.', [1]],
      ['gate-once', 'Orders that expired while it was off are refused.', [2]]]],
  ],
];
