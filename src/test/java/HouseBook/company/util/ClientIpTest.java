package HouseBook.company.util;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ClientIpTest {

    @Test
    void ignoresForwardedHeaderWhenProxyIsNotTrusted() {
        assertEquals("10.0.0.1", ClientIp.resolve("10.0.0.1", "6.6.6.6", false));
    }

    @Test
    void usesLastForwardedAddressWhenProxyIsTrusted() {
        // "1.1.1.1" pode ter sido forjado pelo cliente; "203.0.113.9" foi acrescentado pelo proxy.
        assertEquals("203.0.113.9", ClientIp.resolve("10.0.0.1", "1.1.1.1, 203.0.113.9", true));
    }

    @Test
    void fallsBackToRemoteAddrOnMissingOrInvalidHeader() {
        assertEquals("10.0.0.1", ClientIp.resolve("10.0.0.1", null, true));
        assertEquals("10.0.0.1", ClientIp.resolve("10.0.0.1", "  ", true));
        assertEquals("10.0.0.1", ClientIp.resolve("10.0.0.1", "<script>", true));
        assertEquals("10.0.0.1", ClientIp.resolve("10.0.0.1", "1.1.1.1, ", true));
    }

    @Test
    void handlesIpv6AndUnknownRemote() {
        assertEquals("2001:db8::1", ClientIp.resolve("10.0.0.1", "2001:db8::1", true));
        assertEquals("unknown", ClientIp.resolve(null, null, false));
    }
}
