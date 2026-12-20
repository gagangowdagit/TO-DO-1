package com.gagan.to_do_backend.service;

import com.gagan.to_do_backend.model.ImportantLink;
import com.gagan.to_do_backend.repository.CsvLinkRepository;
import com.gagan.to_do_backend.repository.CsvWorkspaceRepository;
import java.net.URI;
import java.net.URISyntaxException;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ImportantLinkService {

    private final CsvLinkRepository linkRepository;
    private final CsvWorkspaceRepository workspaceRepository;

    public ImportantLinkService(
        CsvLinkRepository linkRepository,
        CsvWorkspaceRepository workspaceRepository
    ) {
        this.linkRepository = linkRepository;
        this.workspaceRepository = workspaceRepository;
    }

    public List<ImportantLink> getAll() {
        return linkRepository.findAll();
    }

    public ImportantLink create(ImportantLink request) {
        validate(request);
        return linkRepository.create(new ImportantLink(
            null, request.getSectionId(), request.getTitle().trim(), request.getUrl().trim()
        ));
    }

    public ImportantLink update(String id, ImportantLink request) {
        linkRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Important link not found"));
        validate(request);
        return linkRepository.update(new ImportantLink(
            id, request.getSectionId(), request.getTitle().trim(), request.getUrl().trim()
        ));
    }

    public void delete(String id) {
        linkRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Important link not found"));
        linkRepository.delete(id);
    }

    private void validate(ImportantLink link) {
        if (link.getTitle() == null || link.getTitle().isBlank() || link.getTitle().trim().length() > 120) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Link title must be between 1 and 120 characters");
        }
        if (link.getSectionId() == null || workspaceRepository.findSectionById(link.getSectionId()).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Link section does not exist");
        }
        validateUrl(link.getUrl());
    }

    private void validateUrl(String value) {
        if (value == null || value.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Link URL is required");
        }
        try {
            URI uri = new URI(value.trim());
            String scheme = uri.getScheme();
            if (!uri.isAbsolute()
                || scheme == null
                || !(scheme.equalsIgnoreCase("http") || scheme.equalsIgnoreCase("https"))
                || uri.getHost() == null) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Link URL must be a valid http or https address"
                );
            }
        } catch (URISyntaxException exception) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Link URL must be a valid http or https address",
                exception
            );
        }
    }
}
