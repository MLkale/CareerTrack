
package com.careertrack.dto.request;

import jakarta.validation.constraints.Size;

public class ProfileRequest {

    @Size(max = 15, message = "Phone number is too long")
    private String phone;

    private String skills;

    private String experience;

    private String education;

    @Size(max = 255)
    private String linkedin;

    @Size(max = 255)
    private String github;

    public ProfileRequest() {
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getSkills() {
        return skills;
    }

    public void setSkills(String skills) {
        this.skills = skills;
    }

    public String getExperience() {
        return experience;
    }

    public void setExperience(String experience) {
        this.experience = experience;
    }

    public String getEducation() {
        return education;
    }

    public void setEducation(String education) {
        this.education = education;
    }

    public String getLinkedin() {
        return linkedin;
    }

    public void setLinkedin(String linkedin) {
        this.linkedin = linkedin;
    }

    public String getGithub() {
        return github;
    }

    public void setGithub(String github) {
        this.github = github;
    }
}
