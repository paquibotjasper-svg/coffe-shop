<?php

header('Content-Type: application/json');

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require __DIR__ . '/PHPMailer-master/src/Exception.php';
require __DIR__ . '/PHPMailer-master/src/PHPMailer.php';
require __DIR__ . '/PHPMailer-master/src/SMTP.php';

// Load configuration
$config = require __DIR__ . '/config.php';

// Only allow POST requests
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    echo json_encode([
        "success" => false,
        "message" => "Invalid request."
    ]);
    exit;
}

// Get form data
$name = trim($_POST["name"] ?? "");
$email = trim($_POST["email"] ?? "");
$subject = trim($_POST["subject"] ?? "");
$message = trim($_POST["message"] ?? "");

// Validate input
if (empty($name) || empty($email) || empty($message)) {
    echo json_encode([
        "success" => false,
        "message" => "Please fill in all required fields."
    ]);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode([
        "success" => false,
        "message" => "Please enter a valid email address."
    ]);
    exit;
}

$mail = new PHPMailer(true);

try {

    // SMTP Settings
    $mail->isSMTP();
    $mail->Host = "smtp.gmail.com";
    $mail->SMTPAuth = true;
    $mail->Username = $config["GMAIL_USER"];
    $mail->Password = $config["GMAIL_APP_PASSWORD"];
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port = 587;

    // Sender & Receiver
    $mail->setFrom($config["GMAIL_USER"], $config["SITE_NAME"]);
    $mail->addAddress($config["TO_EMAIL"]);
    $mail->addReplyTo($email, $name);

    // Email Content
    $mail->isHTML(true);
    $mail->Subject = $subject;

    $mail->Body = "
    <h2>New Contact Form Message</h2>

    <p><strong>Name:</strong> " . htmlspecialchars($name) . "</p>

    <p><strong>Email:</strong> " . htmlspecialchars($email) . "</p>

    <p><strong>Subject:</strong> " . htmlspecialchars($subject) . "</p>

    <p><strong>Message:</strong></p>

    <p>" . nl2br(htmlspecialchars($message)) . "</p>
    ";

    $mail->AltBody =
"Name: $name

Email: $email

Subject: $subject

Message:
$message";

    // Send Email
    $mail->send();

    echo json_encode([
        "success" => true,
        "message" => "Email sent successfully!"
    ]);

} catch (Exception $e) {

    echo json_encode([
        "success" => false,
        "message" => "Mailer Error: " . $mail->ErrorInfo
    ]);

}