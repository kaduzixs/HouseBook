package HouseBook.company.service;

import HouseBook.company.model.User.User;
import HouseBook.company.model.User.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceSecurityTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    private static byte[] png() {
        byte[] d = new byte[40];
        byte[] head = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A};
        System.arraycopy(head, 0, d, 0, head.length);
        return d;
    }

    // ---------- senha ----------

    @Test
    void registerRejectsWeakPasswords() {
        for (String weak : new String[]{"12345678", "somenteletras", "Ab1", "password123"}) {
            assertThrows(IllegalArgumentException.class, () -> userService.register("Ana", "ana@email.com", weak, null), weak);
        }
        verifyNoInteractions(userRepository);
    }

    @Test
    void registerRejectsPasswordOver72Bytes() {
        String longPassword = "ç1".repeat(30);
        assertThrows(IllegalArgumentException.class, () -> userService.register("Ana", "ana@email.com", longPassword, null));
    }

    // ---------- foto ----------

    @Test
    void registerRejectsFakeImageEvenWithImageContentType() {
        MockMultipartFile fake = new MockMultipartFile("foto", "x.png", "image/png", "<script>alert(1)</script>".getBytes());
        assertThrows(IllegalArgumentException.class, () -> userService.register("Ana", "ana@email.com", "SenhaForte123", fake));
        verify(userRepository, never()).saveAndFlush(any());
    }

    @Test
    void registerStoresTheRealImageTypeNotTheOneSentByTheClient() {
        when(passwordEncoder.encode("SenhaForte123")).thenReturn("$2a$hash");
        MockMultipartFile photo = new MockMultipartFile("foto", "x.webp", "image/webp", png());

        assertTrue(userService.register("Ana", "ana@email.com", "SenhaForte123", photo));

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).saveAndFlush(captor.capture());
        assertEquals("image/png", captor.getValue().getFotoContentType());
    }

    @Test
    void registerRejectsDisallowedContentTypeAndOversizedPhoto() {
        MockMultipartFile gif = new MockMultipartFile("foto", "x.gif", "image/gif", png());
        assertThrows(IllegalArgumentException.class, () -> userService.register("Ana", "ana@email.com", "SenhaForte123", gif));

        MockMultipartFile big = new MockMultipartFile("foto", "x.png", "image/png", new byte[2 * 1024 * 1024 + 1]);
        assertThrows(IllegalArgumentException.class, () -> userService.register("Ana", "ana@email.com", "SenhaForte123", big));
    }

    @Test
    void updateProfileRejectsFakeImage() {
        User user = new User("Ana", "ana@email.com", "$2a$hash", null, null);
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        MockMultipartFile fake = new MockMultipartFile("foto", "x.jpg", "image/jpeg", "not an image at all".getBytes());

        assertThrows(IllegalArgumentException.class, () -> userService.atualizarPerfil(1L, "Ana", fake));
        assertNull(user.getFoto());
    }

    // ---------- login ----------

    @Test
    void unknownEmailStillRunsAPasswordComparisonToHideWhichAccountsExist() {
        when(userRepository.findByEmail("fantasma@email.com")).thenReturn(Optional.empty());

        assertTrue(userService.login("fantasma@email.com", "qualquer1").isEmpty());

        verify(passwordEncoder).matches(eq("qualquer1"), anyString());
    }

    @Test
    void accountIsLockedAfterFiveWrongPasswords() {
        User user = new User("Ana", "ana@email.com", "$2a$hash", null, null);
        when(userRepository.findByEmail("ana@email.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("errada123", "$2a$hash")).thenReturn(false);

        for (int i = 0; i < 5; i++) {
            assertTrue(userService.login("ana@email.com", "errada123").isEmpty());
        }
        // Mesmo a senha CERTA é recusada enquanto a conta está bloqueada (nem chega a ser comparada).
        assertTrue(userService.login("ana@email.com", "SenhaForte123").isEmpty());
        verify(passwordEncoder, never()).matches(eq("SenhaForte123"), anyString());
    }

    @Test
    void successfulLoginResetsTheFailureCounter() {
        User user = new User("Ana", "ana@email.com", "$2a$hash", null, null);
        when(userRepository.findByEmail("ana@email.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("errada123", "$2a$hash")).thenReturn(false);
        when(passwordEncoder.matches("SenhaForte123", "$2a$hash")).thenReturn(true);

        for (int round = 0; round < 3; round++) {
            for (int i = 0; i < 4; i++) {
                assertTrue(userService.login("ana@email.com", "errada123").isEmpty());
            }
            assertTrue(userService.login("ana@email.com", "SenhaForte123").isPresent());
        }
    }

    @Test
    void blankCredentialsNeverReachTheRepository() {
        assertTrue(userService.login(null, "x").isEmpty());
        assertTrue(userService.login("a@b.com", null).isEmpty());
        assertTrue(userService.login("  ", "x").isEmpty());
        assertTrue(userService.login("a@b.com", "").isEmpty());
        verifyNoInteractions(userRepository);
    }
}
