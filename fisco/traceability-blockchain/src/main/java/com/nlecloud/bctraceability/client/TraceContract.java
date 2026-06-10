package com.nlecloud.bctraceability.client;

import com.nlecloud.bctraceability.exception.BlockchainException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.List;

@Slf4j
@Component
public class TraceContract {
    @Autowired
    private WeBASEFrontClient weBASEFrontClient;
    
    public String getTraceInfo(Long traceNumber) throws IOException {
        try {
            List<Object> params = List.of(traceNumber);
            return weBASEFrontClient.invokeContract("", "getTraceInfo", params);
        } catch (BlockchainException e) {
            log.error("getTraceInfo error: {}", e.getMessage());
            throw e;
        } catch (Exception e) {
            log.error("getTraceInfo error: {}", e.getMessage());
            throw new BlockchainException("TRACE_INFO_ERROR", "获取溯源信息失败");
        }
    }
}