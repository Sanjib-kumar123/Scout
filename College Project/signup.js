let users = JSON.parse(localStorage.getItem("users")) || {};

  function createAccount(){
    let email = document.getElementById("signupEmail").value.trim();
    let pass = document.getElementById("password").value.trim();
    let cpass = document.getElementById("confirmPassword").value.trim();
    if(!email || !pass || !cpass){ alert("All fields required"); return;}
    if(pass!==cpass){ alert("Passwords do not match"); return;}
    if(users[email]){ alert("User already exists"); return;}
    users[email] = pass;
    localStorage.setItem("users", JSON.stringify(users));
    document.getElementById("signupMsg").innerText="Account Created Successfully!";
    setTimeout(showLogin,1500);
  }

  function login(){
    let email = document.getElementById("loginEmail").value.trim();
    let pass = document.getElementById("loginPassword").value.trim();
    if(users[email] && users[email]===pass){
      document.getElementById("loginMsg").innerText="Login Successful!";
    } else {
      document.getElementById("loginMsg").innerText="Invalid Credentials!";
    }
  }

  function resetPassword(){
    let email = document.getElementById("forgotEmail").value.trim();
    if(!users[email]){ document.getElementById("forgotMsg").innerText="User not found"; return;}
    let newPass = prompt("Enter new password:");
    if(newPass){
      users[email] = newPass;
      localStorage.setItem("users", JSON.stringify(users));
      document.getElementById("forgotMsg").innerText="Password Reset Successful!";
    }
  }

  function showLogin(){
    document.getElementById("signupForm").classList.add("hidden");
    document.getElementById("loginForm").classList.remove("hidden");
    document.getElementById("forgotForm").classList.add("hidden");
  }
  function showSignup(){
    document.getElementById("signupForm").classList.remove("hidden");
    document.getElementById("loginForm").classList.add("hidden");
    document.getElementById("forgotForm").classList.add("hidden");
  }
  function showForgot(){
    document.getElementById("signupForm").classList.add("hidden");
    document.getElementById("loginForm").classList.add("hidden");
    document.getElementById("forgotForm").classList.remove("hidden");
  }