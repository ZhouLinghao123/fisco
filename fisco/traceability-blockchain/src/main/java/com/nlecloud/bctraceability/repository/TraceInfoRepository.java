package com.nlecloud.bctraceability.repository;

import com.nlecloud.bctraceability.model.TraceInfo;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TraceInfoRepository extends MongoRepository<TraceInfo, String> {
    List<TraceInfo> findByTraceNumberOrderByCreateTimeAsc(Long traceNumber);
    
    // 按角色查询
    Page<TraceInfo> findByRole(String role, Pageable pageable);
    
    // 按操作者查询
    Page<TraceInfo> findByOperator(String operator, Pageable pageable);
    
    // 按时间范围查询
    List<TraceInfo> findByCreateTimeBetween(LocalDateTime start, LocalDateTime end);
    
    // 统计各角色的操作数量
    @Query(value = "{ 'role': ?0 }", count = true)
    long countByRole(String role);
    
    // 统计总数
    long count();
}
