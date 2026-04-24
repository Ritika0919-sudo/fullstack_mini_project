package com.jobportal.backend;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");
        
        // Very simple simulated authentication
        // We accept any valid email string that provides a password.
        if (email != null && email.contains("@") && password != null && !password.isEmpty()) {
            System.out.println("User logged in successfully: " + email);
            return ResponseEntity.ok(Map.of("message", "Login successful", "token", "fake-jwt-token-12345", "user", email));
        } else {
            System.out.println("Failed login attempt with email: " + email);
            return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials. Please provide a valid email and password."));
        }
    }
}
