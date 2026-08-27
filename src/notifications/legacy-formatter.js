// This file predates the rest of the codebase's TypeScript/async conventions and
// has never been touched since. It still works fine — nobody has had a reason to
// change it — it's just written the way this module was originally built:
// plain JS, var, string concatenation, and a Node-style error-first callback
// instead of a Promise or async/await.
function formatNotification(channel, payload, callback) {
  var recipient = payload.recipient;
  var message = payload.message;
  var text;

  if (channel === 'email') {
    text = 'Email to ' + recipient + ': ' + message;
  } else if (channel === 'sms') {
    text = 'SMS to ' + recipient + ': ' + message;
  } else if (channel === 'push') {
    text = 'Push to ' + recipient + ': ' + message;
  } else {
    callback(new Error('Unknown channel: ' + channel));
    return;
  }

  callback(null, text);
}

module.exports = { formatNotification: formatNotification };
