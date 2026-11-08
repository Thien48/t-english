package com.tenglish.dictionary;
import com.tenglish.config.SecurityConfig;
import com.tenglish.vocabulary.notes.WordNotesService;
import com.tenglish.admin.service.*;
import com.tenglish.account.service.UserIdentityResolver;
import java.time.Clock;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.client.OAuth2AuthorizedClientService;
import org.springframework.test.web.servlet.MockMvc;
import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
@WebMvcTest(DictionaryController.class)
@Import({SecurityConfig.class, DictionarySensesSecurityTests.SecuritySetup.class})
@TestPropertySource(properties="app.public-origin=http://localhost:3000")
class DictionarySensesSecurityTests {
 @org.springframework.boot.test.context.TestConfiguration
 @org.springframework.security.config.annotation.web.configuration.EnableWebSecurity
 static class SecuritySetup {}
 @Autowired MockMvc mvc;
 @MockitoBean DictionaryService dictionary;
 @MockitoBean WordNotesService owners;
 @MockitoBean ClientRegistrationRepository clients;
 @MockitoBean OAuth2AuthorizedClientService authorizedClients;
 @MockitoBean AdminEnrollmentService enrollment;
 @MockitoBean UserIdentityResolver identities;
 @MockitoBean AdminAccountManagementService accounts;
 @MockitoBean Clock clock;
 @Test void anonymousRequestIsRejectedBeforeProvider() throws Exception {
  mvc.perform(get("/api/v1/dictionary/senses").param("term","run")).andExpect(status().isUnauthorized());
  verifyNoInteractions(dictionary);
 }
 @Test void learnerCanReadSensesWithNoStore() throws Exception {
  when(dictionary.senses(anyString(),eq("run"),eq("en"))).thenReturn(new DictionaryService.Senses("run",List.of(),"","",""));
  mvc.perform(get("/api/v1/dictionary/senses").param("term","run").with(user("learner").roles("USER"))).andExpect(status().isOk()).andExpect(header().string("Cache-Control","no-store"));
 }
 @Test void unrelatedRoleCannotReadSenses() throws Exception {
  mvc.perform(get("/api/v1/dictionary/senses").param("term","run").with(user("other").roles("OTHER"))).andExpect(status().isForbidden());
  verifyNoInteractions(dictionary);
 }
}
