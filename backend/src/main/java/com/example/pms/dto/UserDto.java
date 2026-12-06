package com.example.pms.dto;

import com.example.pms.entity.Role;

public class UserDto {
    private Long id;
    private String name;
    private String email;
    private Role role;
    private String phone;
    private String title;
    private String department;
    private String specialty;
    private Long patientId;
    private Long doctorId;
    private boolean mustChangePassword;

    public UserDto() {}

    public UserDto(Long id, String name, String email, Role role, String phone, String title,
                   String department, String specialty, Long patientId, Long doctorId, boolean mustChangePassword) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.role = role;
        this.phone = phone;
        this.title = title;
        this.department = department;
        this.specialty = specialty;
        this.patientId = patientId;
        this.doctorId = doctorId;
        this.mustChangePassword = mustChangePassword;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getSpecialty() { return specialty; }
    public void setSpecialty(String specialty) { this.specialty = specialty; }

    public Long getPatientId() { return patientId; }
    public void setPatientId(Long patientId) { this.patientId = patientId; }

    public Long getDoctorId() { return doctorId; }
    public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }

    public boolean isMustChangePassword() { return mustChangePassword; }
    public void setMustChangePassword(boolean mustChangePassword) { this.mustChangePassword = mustChangePassword; }
}
