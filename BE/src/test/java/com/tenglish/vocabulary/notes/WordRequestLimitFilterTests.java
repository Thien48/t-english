package com.tenglish.vocabulary.notes;
import static org.assertj.core.api.Assertions.*;
import java.io.IOException;
import java.util.concurrent.atomic.AtomicBoolean;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
class WordRequestLimitFilterTests {
    @Test void rejectsKnownOversizeBeforeParsing()throws Exception{
        var request=new MockHttpServletRequest("POST","/api/v1/me/word-notes");request.setContent(new byte[65537]);
        var response=new MockHttpServletResponse();var reached=new AtomicBoolean();
        new WordRequestLimitFilter().doFilter(request,response,(a,b)->reached.set(true));
        assertThat(response.getStatus()).isEqualTo(413);assertThat(reached).isFalse();
    }
    @Test void boundsUnknownLengthStreamingRequests(){
        var request=new MockHttpServletRequest("POST","/api/v1/me/word-notes"){
            @Override public long getContentLengthLong(){return -1;}
            @Override public int getContentLength(){return -1;}
        };request.setContent(new byte[65537]);
        assertThatThrownBy(()->new WordRequestLimitFilter().doFilter(request,new MockHttpServletResponse(),(a,b)->a.getInputStream().readAllBytes())).isInstanceOf(IOException.class);
    }
}
