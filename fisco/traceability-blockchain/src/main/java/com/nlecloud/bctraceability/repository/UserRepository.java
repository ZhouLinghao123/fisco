package com.nlecloud.bctraceability.repository;

import com.nlecloud.bctraceability.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface UserRepository extends MongoRepository<User, String> {
    User findByUsername(String username);
    List<User> findByType(Integer type);
}