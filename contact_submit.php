<?php

session_start();

function contact_redirect(string $status): void
{
    header('Location: Contact.html?contact=' . rawurlencode($status) . '#contact-form', true, 303);
    exit;
}

function contact_post_value(string $key): string
{
    return isset($_POST[$key]) && is_string($_POST[$key]) ? trim($_POST[$key]) : '';
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    http_response_code(405);
    exit('Method not allowed.');
}

if (contact_post_value('company_website') !== '') {
    contact_redirect('invalid');
}

$lastSubmission = $_SESSION['last_contact_submission'] ?? 0;
if (is_int($lastSubmission) && $lastSubmission > time() - 20) {
    contact_redirect('rate_limited');
}

$name = contact_post_value('name');
$email = contact_post_value('email');
$topic = contact_post_value('topic');
$message = contact_post_value('message');
$allowedTopics = ['Our programs', 'Volunteering', 'Partnerships', 'Something else'];
$nameLength = preg_match_all('/./us', $name);
$messageLength = preg_match_all('/./us', $message);

if (
    $name === '' ||
    $nameLength === false ||
    $nameLength > 120 ||
    strlen($email) > 254 ||
    filter_var($email, FILTER_VALIDATE_EMAIL) === false ||
    !in_array($topic, $allowedTopics, true) ||
    $message === '' ||
    $messageLength === false ||
    $messageLength > 10000
) {
    contact_redirect('invalid');
}

try {
    require __DIR__ . '/config.php';

    if (!isset($conn) || !($conn instanceof mysqli)) {
        error_log('Contact form could not connect to the configured database.');
        contact_redirect('unavailable');
    }

    $statement = $conn->prepare(
        'INSERT INTO contact_messages (name, email, topic, message) VALUES (?, ?, ?, ?)'
    );
    if (!$statement) {
        error_log('Contact form could not prepare its database insert: ' . $conn->error);
        contact_redirect('unavailable');
    }

    if (!$statement->bind_param('ssss', $name, $email, $topic, $message)) {
        error_log('Contact form could not bind its database insert: ' . $statement->error);
        $statement->close();
        contact_redirect('unavailable');
    }

    if (!$statement->execute()) {
        error_log('Contact form could not save a message: ' . $statement->error);
        $statement->close();
        contact_redirect('unavailable');
    }

    $statement->close();
} catch (mysqli_sql_exception $exception) {
    error_log('Contact form database error: ' . $exception->getMessage());
    contact_redirect('unavailable');
}

$_SESSION['last_contact_submission'] = time();
contact_redirect('sent');
