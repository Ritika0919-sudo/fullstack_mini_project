package com.jobportal.backend;

import org.springframework.web.bind.annotation.*;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = "*") // Allow frontend to call the API
public class JobController {

    private List<Job> jobs = new ArrayList<>();
    private long currentId = 1;

    public JobController() {
        // Add some dummy in-memory data
        jobs.add(new Job(currentId++, "Frontend Developer", "Tech Corp", "Remote", "Looking for a React expert."));
        jobs.add(new Job(currentId++, "Backend Engineer", "Data Systems", "New York", "Java and Spring Boot experience required."));
    }

    @GetMapping
    public List<Job> getAllJobs() {
        return jobs;
    }

    @PostMapping
    public Job createJob(@RequestBody Job job) {
        job.setId(currentId++);
        jobs.add(job);
        return job;
    }

    @DeleteMapping("/{id}")
    public void deleteJob(@PathVariable Long id) {
        jobs.removeIf(job -> job.getId().equals(id));
    }

    @PostMapping("/{id}/apply")
    public org.springframework.http.ResponseEntity<String> applyForJob(
            @PathVariable Long id, 
            @RequestParam("resume") org.springframework.web.multipart.MultipartFile resume) {
        
        boolean exists = jobs.stream().anyMatch(j -> j.getId().equals(id));
        if (!exists) {
            return org.springframework.http.ResponseEntity.notFound().build();
        }
        
        System.out.println("Received application for job ID " + id + " with resume: " + resume.getOriginalFilename());
        return org.springframework.http.ResponseEntity.ok().body("{\"message\": \"Application submitted successfully\"}");
    }
}
