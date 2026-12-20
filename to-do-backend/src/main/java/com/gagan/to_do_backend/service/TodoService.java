package com.gagan.to_do_backend.service;

import com.gagan.to_do_backend.model.Section;
import java.util.List;
import com.gagan.to_do_backend.model.Todo;
import java.util.Optional;
import com.gagan.to_do_backend.repository.CsvLinkRepository;
import com.gagan.to_do_backend.repository.CsvWorkspaceRepository;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TodoService {

    private static final List<String> STATUSES = List.of("pending", "in-progress", "on-hold", "completed");

    private final CsvWorkspaceRepository repository;
    private final CsvLinkRepository linkRepository;
    private final LocalAttachmentStorage attachmentStorage;

    public TodoService(
        CsvWorkspaceRepository repository,
        CsvLinkRepository linkRepository,
        LocalAttachmentStorage attachmentStorage
    ) {
        this.repository = repository;
        this.linkRepository = linkRepository;
        this.attachmentStorage = attachmentStorage;
    }

    public List<Section> getSections() {
        return repository.findAllSections();
    }

    public Section addSection(String name) {
        return repository.saveSection(validateSectionName(name, null));
    }

    public Section renameSection(String id, String name) {
        repository.findSectionById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Section not found"));
        String normalizedName = validateSectionName(name, id);
        return repository.renameSection(id, normalizedName);
    }

    public void deleteSection(String id) {
        repository.findSectionById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Section not found"));
        if (repository.findAllTodos().stream().anyMatch(todo -> id.equals(todo.getSectionId()))
            || linkRepository.existsBySectionId(id)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Move or delete this section's todos and links before deleting it"
            );
        }
        try {
            repository.deleteSection(id);
        } catch (IllegalStateException exception) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Move or delete this section's todos and links before deleting it",
                exception
            );
        }
    }

    private String validateSectionName(String name, String sectionId) {
        if (name == null || name.isBlank() || name.trim().length() > 80) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Section name must be between 1 and 80 characters");
        }
        String normalizedName = name.trim();
        boolean duplicate = repository.findAllSections().stream()
            .anyMatch(section -> !section.getId().equals(sectionId)
                && section.getName().equalsIgnoreCase(normalizedName));
        if (duplicate) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A section with that name already exists");
        }
        return normalizedName;
    }

    public List<Todo> getAllTodos() {
        return repository.findAllTodos();
    }

    public Todo createTodo(Todo todo, MultipartFile file) {
        validateTodo(todo);
        LocalAttachmentStorage.StoredAttachment attachment = attachmentStorage.store(file);
        if (attachment != null) {
            todo.setAttachmentId(attachment.id());
            todo.setLocalFileName(attachment.fileName());
        }
        try {
            return repository.saveTodo(todo);
        } catch (RuntimeException exception) {
            deleteNewAttachment(attachment, exception);
            throw exception;
        }
    }

    public Todo updateTodo(String id, Todo update, MultipartFile file, boolean removeAttachment) {
        Todo existing = repository.findTodoById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Todo not found"));
        validateTodo(update);

        Todo updated = new Todo(
            id, update.getSectionId(), update.getSubject().trim(), update.getDescription(),
            update.getStatus(), existing.getAttachmentId(), existing.getLocalFileName()
        );
        LocalAttachmentStorage.StoredAttachment newAttachment = attachmentStorage.store(file);
        if (newAttachment != null) {
            updated.setAttachmentId(newAttachment.id());
            updated.setLocalFileName(newAttachment.fileName());
        } else if (removeAttachment) {
            updated.setAttachmentId(null);
            updated.setLocalFileName(null);
        }

        Todo saved;
        try {
            saved = repository.saveTodo(updated);
        } catch (RuntimeException exception) {
            if (newAttachment != null) {
                deleteNewAttachment(newAttachment, exception);
            }
            throw exception;
        }
        if ((newAttachment != null || removeAttachment) && existing.getAttachmentId() != null) {
            attachmentStorage.delete(existing.getAttachmentId());
        }
        return saved;
    }

    public void deleteTodo(String id) {
        Todo todo = repository.findTodoById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Todo not found"));
        repository.deleteTodo(id);
        if (todo.getAttachmentId() != null) {
            attachmentStorage.delete(todo.getAttachmentId());
        }
    }

    public AttachmentDownload getAttachment(String id) {
        Optional<Todo> todo = repository.findAllTodos().stream()
            .filter(candidate -> id.equals(candidate.getAttachmentId()))
            .findFirst();
        Todo owner = todo.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Attachment not found"));
        return new AttachmentDownload(attachmentStorage.load(id), owner.getLocalFileName());
    }

    private void validateTodo(Todo todo) {
        if (todo.getSubject() == null || todo.getSubject().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Todo subject is required");
        }
        if (todo.getSectionId() == null || repository.findSectionById(todo.getSectionId()).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Todo section does not exist");
        }
        if (todo.getStatus() == null || !STATUSES.contains(todo.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Todo status is invalid");
        }
    }

    private void deleteNewAttachment(
        LocalAttachmentStorage.StoredAttachment attachment,
        RuntimeException cause
    ) {
        if (attachment != null) {
            try {
                attachmentStorage.delete(attachment.id());
            } catch (RuntimeException cleanupException) {
                cause.addSuppressed(cleanupException);
            }
        }
    }

    public record AttachmentDownload(Resource resource, String fileName) {
    }
}

