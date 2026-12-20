package com.gagan.to_do_backend.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.gagan.to_do_backend.model.ImportantLink;
import com.gagan.to_do_backend.model.Section;
import com.gagan.to_do_backend.service.ImportantLinkService;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.web.server.ResponseStatusException;

class ImportantLinkServiceTests {

    @TempDir
    Path temporaryDirectory;

    @Test
    void createsUpdatesAndDeletesLinksAcrossCsvReloads() {
        CsvWorkspaceRepository workspace = new CsvWorkspaceRepository(
            temporaryDirectory.resolve("workspace.csv")
        );
        Path linksPath = temporaryDirectory.resolve("links.csv");
        CsvLinkRepository repository = new CsvLinkRepository(linksPath);
        ImportantLinkService service = new ImportantLinkService(repository, workspace);
        Section section = workspace.findAllSections().get(0);

        ImportantLink created = service.create(new ImportantLink(
            null, section.getId(), "Project, \"home\"", "https://example.com/docs?q=a,b"
        ));

        CsvLinkRepository reloaded = new CsvLinkRepository(linksPath);
        assertEquals(created, reloaded.findById(created.getId()).orElseThrow());
        assertTrue(reloaded.existsBySectionId(section.getId()));

        ImportantLink updated = service.update(created.getId(), new ImportantLink(
            created.getId(), section.getId(), "Updated project", "https://example.org/guide"
        ));
        assertEquals("Updated project", updated.getTitle());

        service.delete(created.getId());

        assertFalse(repository.existsBySectionId(section.getId()));
        assertTrue(repository.findAll().isEmpty());
    }

    @Test
    void rejectsNonHttpLinksAndUnknownSections() {
        CsvWorkspaceRepository workspace = new CsvWorkspaceRepository(
            temporaryDirectory.resolve("validation-workspace.csv")
        );
        ImportantLinkService service = new ImportantLinkService(
            new CsvLinkRepository(temporaryDirectory.resolve("validation-links.csv")),
            workspace
        );
        Section section = workspace.findAllSections().get(0);

        ResponseStatusException invalidScheme = assertThrows(
            ResponseStatusException.class,
            () -> service.create(new ImportantLink(null, section.getId(), "Unsafe", "javascript:alert(1)"))
        );
        assertEquals(400, invalidScheme.getStatusCode().value());

        ResponseStatusException unknownSection = assertThrows(
            ResponseStatusException.class,
            () -> service.create(new ImportantLink(null, "missing", "Example", "https://example.com"))
        );
        assertEquals(400, unknownSection.getStatusCode().value());
    }
}
