<?php

@include 'config.php';

if(isset($_POST['submit'])){

   $name = mysqli_real_escape_string($conn, $_POST['name']);
   $email = mysqli_real_escape_string($conn, $_POST['email']);
   $pass = md5($_POST['password']);
   $cpass = md5($_POST['cpassword']);
   $user_type = $_POST['user_type'];

   $select = " SELECT * FROM user_form WHERE email = '$email' && password = '$pass' ";

   $result = mysqli_query($conn, $select);

   if(mysqli_num_rows($result) > 0){

      $error[] = 'user already exist!';

   }else{

      if($pass != $cpass){
         $error[] = 'password not matched!';
      }else{
         $insert = "INSERT INTO user_form(name, email, password, user_type) VALUES('$name','$email','$pass','$user_type')";
         mysqli_query($conn, $insert);
         header('location:login_form.php');
      }
   }

};
?>


<!DOCTYPE html>
<html lang="en">
<head>
   <meta charset="UTF-8">
   <meta http-equiv="X-UA-Compatible" content="IE=edge">
   <meta name="viewport" content="width=device-width, initial-scale=1.0">
   <title>Create an account | Human Care Foundation</title>
   <link rel="stylesheet" href="stylesheet.css">

</head>
<body>
   
<main class="auth-page">
   <div class="auth-shell">
      <aside class="auth-aside">
         <a class="brand" href="index.html"><img class="brand-mark" src="brand-mark.svg" alt=""><span>Human Care <b>Foundation</b></span></a>
         <div class="auth-aside-copy"><h1>Care grows <em>together.</em></h1><p>Join a community working toward a healthier, more hopeful future.</p></div>
         <p class="auth-aside-foot">Care, dignity, and opportunity for all.</p>
      </aside>
      <form class="auth-card" action="" method="post">
         <a class="auth-back" href="index.html">← Back to home</a>
         <p class="eyebrow"><span></span> Join the community</p>
         <h2>Create account</h2>
         <p class="auth-intro">Add your details below to get started.</p>
         <?php
         if(isset($error)){
            foreach($error as $error){
               echo '<span class="error-msg">'.$error.'</span>';
            };
         };
         ?>
         <label for="register-name">Your name</label>
         <input id="register-name" type="text" name="name" autocomplete="name" required>
         <label for="register-email">Email address</label>
         <input id="register-email" type="email" name="email" autocomplete="email" required>
         <label for="register-password">Password</label>
         <input id="register-password" type="password" name="password" autocomplete="new-password" required>
         <label for="register-confirm">Confirm password</label>
         <input id="register-confirm" type="password" name="cpassword" autocomplete="new-password" required>
         <label for="register-type">Account type</label>
         <select id="register-type" name="user_type"><option value="user">Community member</option><option value="admin">Administrator</option></select>
         <button type="submit" name="submit" class="button button-dark">Create account <span aria-hidden="true">↗</span></button>
         <p class="auth-switch">Already registered? <a href="login_form.php">Sign in</a></p>
      </form>
   </div>
</main>

</body>
</html>