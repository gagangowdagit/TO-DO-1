package com.gagan.to_do_backend.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Todo {

    private String id;
    private String sectionId;
    private String subject;
    private String description;
    private String status;
    private String attachmentId;
    private String localFileName;
}