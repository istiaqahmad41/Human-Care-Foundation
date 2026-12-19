<?php

@include 'config.php';

session_start();

if(!isset($_SESSION['admin_name'])){
   header('location:login_form.php');
}

?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Administrator | Human Care Foundation</title>
    <link rel="stylesheet" href="stylesheet.css">
</head>
<body>
    <div class="dashboard-page">
        <header class="dashboard-header"><a class="brand" href="index.html"><img class="brand-mark" src="brand-mark.svg" alt=""><span>Human Care <b>Foundation</b></span></a><a href="logout.php" class="button button-dark">Sign out <span aria-hidden="true">↗</span></a></header>
        <main class="dashboard-main">
            <section class="dashboard-card">
                <div class="dashboard-welcome"><p class="eyebrow"><span></span> Administrator</p><h1>Welcome,<br><em><?php echo htmlspecialchars($_SESSION['admin_name'], ENT_QUOTES, 'UTF-8'); ?>.</em></h1><p>Thank you for supporting the work of Human Care Foundation. This portal is a simple account landing page.</p><div class="dashboard-links"><a href="Program.html" class="button button-dark">View programs <span aria-hidden="true">↗</span></a><a href="Contact.html" class="button">Contact us <span aria-hidden="true">↗</span></a></div></div>
                <aside class="dashboard-aside"><p class="eyebrow eyebrow-light"><span></span> Human Care Foundation</p><h2>Care, dignity, and opportunity for all.</h2><p>Explore the foundation's current areas of focus and connect with us to learn more.</p><a href="About.html" class="button button-outline">About the foundation <span aria-hidden="true">↗</span></a><p class="dashboard-note">No administration tools are connected in this demo.</p></aside>
            </section>
        </main>
        <footer class="dashboard-footer">© 2026 Human Care Foundation</footer>
    </div>
</body>
</html>