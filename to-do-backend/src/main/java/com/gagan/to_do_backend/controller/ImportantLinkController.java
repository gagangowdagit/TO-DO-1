package com.gagan.to_do_backend.controller;

import com.gagan.to_do_backend.model.ImportantLink;
import com.gagan.to_do_backend.service.ImportantLinkService;
import java.util.List;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/links")
@CrossOrigin(origins = "http://localhost:5173")
public class ImportantLinkController {

    private final ImportantLinkService linkService;

    public ImportantLinkController(ImportantLinkService linkService) {
        this.linkService = linkService;
    }

    @GetMapping
    public List<ImportantLink> getAll() {
        return linkService.getAll();
    }

    @PostMapping
    public ImportantLink create(@RequestBody ImportantLink link) {
        return linkService.create(link);
    }

    @PutMapping("/{id}")
    public ImportantLink update(@PathVariable String id, @RequestBody ImportantLink link) {
        return linkService.update(id, link);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        linkService.delete(id);
    }
}
