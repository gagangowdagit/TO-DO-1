package com.gagan.to_do_backend.repository;

import com.gagan.to_do_backend.model.Todo;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface TodoRepository extends MongoRepository<Todo, String> {
    
}