<?php

@include 'config.php';

session_start();

if(!isset($_SESSION['user_name'])){
   header('location:login_form.php');
}

?>

<!DOCTYPE html>
<html lang="en">
<head>
   <meta charset="UTF-8">
   <meta http-equiv="X-UA-Compatible" content="IE=edge">
   <meta name="viewport" content="width=device-width, initial-scale=1.0">
   <title>Member | Human Care Foundation</title>
    <link rel="stylesheet" href="stylesheet.css">
 
</head>
<body>

   
<div class="dashboard-page">
   <header class="dashboard-header"><a class="brand" href="index.html"><img class="brand-mark" src="brand-mark.svg" alt=""><span>Human Care <b>Foundation</b></span></a><a href="logout.php" class="button button-dark">Sign out <span aria-hidden="true">↗</span></a></header>
   <main class="dashboard-main">
      <section class="dashboard-card">
         <div class="dashboard-welcome"><p class="eyebrow"><span></span> Community member</p><h1>Welcome,<br><em><?php echo htmlspecialchars($_SESSION['user_name'], ENT_QUOTES, 'UTF-8'); ?>.</em></h1><p>Thank you for being part of a community that cares. Discover how Human Care Foundation works alongside families and local partners.</p><div class="dashboard-links"><a href="Program.html" class="button button-dark">Explore programs <span aria-hidden="true">↗</span></a><a href="pay.html" class="button">Support our work <span aria-hidden="true">↗</span></a></div></div>
         <aside class="dashboard-aside"><p class="eyebrow eyebrow-light"><span></span> Get involved</p><h2>Small acts of care can help build a brighter future.</h2><p>Find a way to take part, share an idea, or ask us about our community programs.</p><a href="Contact.html" class="button button-outline">Get in touch <span aria-hidden="true">↗</span></a></aside>
      </section>
   </main>
   <footer class="dashboard-footer">© 2026 Human Care Foundation</footer>
</div>

</body>
</html>