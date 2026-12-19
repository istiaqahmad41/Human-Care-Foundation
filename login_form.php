<?php

@include 'config.php';

session_start();

if(isset($_POST['submit'])){

  
   $email = mysqli_real_escape_string($conn, $_POST['email']);
   $pass = md5($_POST['password']);
   $cpass = md5($_POST['cpassword']);
   $user_type = $_POST['user_type'];

   $select = " SELECT * FROM user_form WHERE email = '$email' && password = '$pass' ";

   $result = mysqli_query($conn, $select);

   if(mysqli_num_rows($result) > 0){

      $row = mysqli_fetch_array($result);

      if($row['user_type'] == 'admin'){

         $_SESSION['admin_name'] = $row['name'];
         header('location:admin_page.php');

      }elseif($row['user_type'] == 'user'){

         $_SESSION['user_name'] = $row['name'];
         header('location:user_page.php');

      }
     
   }else{
      $error[] = 'incorrect email or password!';
   }

};
?>


<!DOCTYPE html>
<html lang="en">
<head>
   <meta charset="UTF-8">
   <meta http-equiv="X-UA-Compatible" content="IE=edge">
   <meta name="viewport" content="width=device-width, initial-scale=1.0">
   <title>Sign in | Human Care Foundation</title>
   <link rel="stylesheet" href="stylesheet.css">

</head>
<body>
   
<main class="auth-page">
   <div class="auth-shell">
      <aside class="auth-aside">
         <a class="brand" href="index.html"><img class="brand-mark" src="brand-mark.svg" alt=""><span>Human Care <b>Foundation</b></span></a>
         <div class="auth-aside-copy"><h1>Welcome <em>back.</em></h1><p>Thank you for being part of a community that cares.</p></div>
         <p class="auth-aside-foot">Care, dignity, and opportunity for all.</p>
      </aside>
      <form class="auth-card" action="" method="post">
         <a class="auth-back" href="index.html">← Back to home</a>
         <p class="eyebrow"><span></span> Member access</p>
         <h2>Sign in</h2>
         <p class="auth-intro">Use your account details to continue.</p>
         <?php
         if(isset($error)){
            foreach($error as $error){
               echo '<span class="error-msg">'.$error.'</span>';
            };
         };
         ?>
         <label for="login-email">Email address</label>
         <input id="login-email" type="email" name="email" autocomplete="email" required>
         <label for="login-password">Password</label>
         <input id="login-password" type="password" name="password" autocomplete="current-password" required>
         <button type="submit" name="submit" class="button button-dark">Sign in <span aria-hidden="true">↗</span></button>
         <p class="auth-switch">New here? <a href="register_form.php">Create an account</a></p>
      </form>
   </div>
</main>

</body>
</html>