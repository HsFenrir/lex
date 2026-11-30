package br.com.lex.security;

import br.com.lex.domain.contabil.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.core.env.Environment;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.forwardedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AutenticacaoController.class)
@ActiveProfiles("prod")
@Import({SegurancaWeb.class, DistribuicaoSpa.class})
class DistribuicaoSpaTest {

    private static final String ID = "4f12d737-b095-46ff-bd03-8b39db25e635";

    @Autowired private MockMvc mvc;
    @Autowired private Environment ambiente;
    @MockitoBean private UsuarioRepository repositorio;
    @MockitoBean private UsuarioService usuarios;
    @MockitoBean private Credenciais credenciais;
    @MockitoBean private AuditoriaAutenticacao auditoria;
    @MockitoBean private LimiteAutenticacao limite;

    @Test
    void encaminhaRotasConhecidas() throws Exception {
        for (String rota : new String[]{"/", "/login", "/relatorios", "/empresas/" + ID + "/editar",
                "/lancamentos/" + ID + "/" + ID + "/estornar",
                "/estoque/produtos/" + ID, "/patrimonio/ativos/" + ID}) {
            mvc.perform(get(rota)).andExpect(status().isOk()).andExpect(forwardedUrl("/index.html"));
        }
    }

    @Test
    void mantemAusenciaDeRecursosSemFallback() throws Exception {
        for (String rota : new String[]{"/desconhecida", "/estoque/produtos/invalido", "/api", "/api/v1",
                "/api/v1/inexistente", "/error"}) {
            mvc.perform(get(rota)).andExpect(status().isUnauthorized()).andExpect(forwardedUrl(null));
        }
        mvc.perform(get("/assets/ausente.js")).andExpect(status().isNotFound()).andExpect(forwardedUrl(null));
    }

    @Test
    void preservaAutorizacaoDaApiEPdf() throws Exception {
        for (String rota : new String[]{"/api/v1/empresas",
                "/api/v1/empresas/" + ID + "/exercicios/" + ID + "/relatorios/diario/pdf"}) {
            mvc.perform(get(rota)).andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.code").value("AUTENTICACAO_NECESSARIA"))
                    .andExpect(forwardedUrl(null));
        }
    }

    @Test
    void preservaCsrfENegaEscritaNaSpa() throws Exception {
        mvc.perform(post("/api/v1/empresas")).andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACESSO_PROIBIDO"));
        for (var requisicao : new MockHttpServletRequestBuilder[]{
                post("/empresas"), patch("/empresas"), delete("/empresas")}) {
            mvc.perform(requisicao.with(csrf())).andExpect(status().isUnauthorized()).andExpect(forwardedUrl(null));
        }
    }

    @Test
    void usaEnderecoTcpParaLimitarCsrf() throws Exception {
        mvc.perform(get("/api/v1/auth/csrf").with(request -> {
                    request.setRemoteAddr("127.0.0.1");
                    return request;
                }).header("X-Forwarded-For", "192.0.2.1").header("X-Forwarded-Proto", "https")
                .header("Forwarded", "for=192.0.2.1;proto=https"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.token").isNotEmpty());
        verify(limite).contabilizar(LimiteAutenticacao.Rota.CSRF, "127.0.0.1");
    }

    @Test
    void carregaRestricoesDeProducao() {
        assertThat(ambiente.getProperty("server.address")).isEqualTo("127.0.0.1");
        assertThat(ambiente.getProperty("server.port")).isEqualTo("18080");
        assertThat(ambiente.getProperty("server.forward-headers-strategy")).isEqualTo("none");
        assertThat(ambiente.getProperty("server.servlet.session.cookie.secure")).isEqualTo("true");
        assertThat(ambiente.getProperty("spring.jpa.hibernate.ddl-auto")).isEqualTo("validate");
        assertThat(ambiente.getProperty("spring.flyway.enabled")).isEqualTo("true");
    }
}
