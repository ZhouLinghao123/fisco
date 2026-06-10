package com.nlecloud.bctraceability.repository;

import com.nlecloud.bctraceability.model.Food;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FoodRepository extends MongoRepository<Food, String> {
    Optional<Food> findByTraceNumber(Long traceNumber);
    List<Food> findAllByOrderByCreateTimeDesc();
    
    // 搜索功能
    @Query("{ $or: [ " +
           "{ 'foodName': { $regex: ?0, $options: 'i' } }, " +
           "{ 'traceNumber': { $regex: ?0, $options: 'i' } }, " +
           "{ 'creator': { $regex: ?0, $options: 'i' } } " +
           "] }")
    Page<Food> search(String keyword, Pageable pageable);
    
    // 按创建者查询
    Page<Food> findByCreator(String creator, Pageable pageable);
    
    // 统计总数
    long count();
}
