package com.javamailer.security;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtTokenProviderTest {

    private static final String SECRET_32 = "0123456789abcdef0123456789abcdef";

    @Test
    void rejectsSecretShorterThan256Bits() {
        // 22 bytes = 176 bits: the old application.properties fallback that broke login.
        IllegalStateException e = assertThrows(IllegalStateException.class,
                () -> new JwtTokenProvider("change-me-min-32-chars", 60_000));
        assertTrue(e.getMessage().contains("JWT_SECRET"));
    }

    @Test
    void rejectsMissingSecret() {
        assertThrows(IllegalStateException.class, () -> new JwtTokenProvider("", 60_000));
        assertThrows(IllegalStateException.class, () -> new JwtTokenProvider(null, 60_000));
    }

    @Test
    void issuesAndValidatesTokenWith256BitSecret() {
        JwtTokenProvider provider = new JwtTokenProvider(SECRET_32, 60_000);

        String token = provider.generateToken(42L, "user@example.com");

        assertTrue(provider.validateToken(token));
        assertEquals(42L, provider.getUserIdFromToken(token));
        assertEquals("user@example.com", provider.getEmailFromToken(token));
    }

    @Test
    void refreshTokenIsValid() {
        JwtTokenProvider provider = new JwtTokenProvider(SECRET_32, 60_000);
        assertTrue(provider.validateToken(provider.generateRefreshToken(7L, "a@b.co")));
    }

    @Test
    void rejectsTokenSignedWithDifferentSecret() {
        JwtTokenProvider a = new JwtTokenProvider(SECRET_32, 60_000);
        JwtTokenProvider b = new JwtTokenProvider(SECRET_32.toUpperCase(), 60_000);

        String token = a.generateToken(1L, "x@y.z");

        assertThrows(RuntimeException.class, () -> b.validateToken(token));
    }
}
