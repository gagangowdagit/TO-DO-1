package com.gagan.to_do_backend.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ImportantLink {

    private String id;
    private String sectionId;
    private String title;
    private String url;
}
