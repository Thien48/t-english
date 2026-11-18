package com.tenglish.vocabulary.notes;
import java.io.IOException;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@Order(100)
public class WordRequestLimitFilter extends OncePerRequestFilter {
    private static final int LIMIT=64*1024;
    /** Bounds every word-notes body: saving a word and rating a review (VOCAB-008). */
    private static final java.util.regex.Pattern REVIEW=java.util.regex.Pattern.compile("/api/v1/me/word-notes/[^/]+/review");
    @Override protected boolean shouldNotFilter(HttpServletRequest request){String uri=request.getRequestURI();return !"POST".equals(request.getMethod()) || !("/api/v1/me/word-notes".equals(uri) || REVIEW.matcher(uri).matches());}
    @Override protected void doFilterInternal(HttpServletRequest request,HttpServletResponse response,FilterChain chain) throws ServletException,IOException {
        if(request.getContentLengthLong()>LIMIT){response.setStatus(413);response.setContentType("application/problem+json");response.setHeader("Cache-Control","no-store");response.getWriter().write("{\"title\":\"Word request exceeds limit\",\"status\":413}");return;}
        chain.doFilter(new HttpServletRequestWrapper(request){
            private ServletInputStream limited;
            @Override public ServletInputStream getInputStream() throws IOException {
                if(limited==null){var original=super.getInputStream();limited=new ServletInputStream(){
                    private int count;
                    @Override public int read() throws IOException {int value=original.read();if(value!=-1 && ++count>LIMIT)throw new IOException("Word request exceeds limit.");return value;}
                    @Override public int read(byte[] bytes,int offset,int length)throws IOException{int n=original.read(bytes,offset,Math.min(length,LIMIT-count+1));if(n>0 && (count+=n)>LIMIT)throw new IOException("Word request exceeds limit.");return n;}
                    @Override public boolean isFinished(){return original.isFinished();}
                    @Override public boolean isReady(){return original.isReady();}
                    @Override public void setReadListener(ReadListener listener){original.setReadListener(listener);}
                };}return limited;
            }
        },response);
    }
}
