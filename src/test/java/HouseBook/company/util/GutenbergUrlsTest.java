package HouseBook.company.util;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class GutenbergUrlsTest {

    @Test
    void buildsCanonicalAndEbookUrlsOnlyForNumericIds() {
        assertEquals("https://www.gutenberg.org/cache/epub/84/pg84.txt", GutenbergUrls.canonicalText("84"));
        assertEquals("https://www.gutenberg.org/ebooks/84.txt.utf-8", GutenbergUrls.ebookText("84"));
    }

    @Test
    void rejectsNonNumericIdsPreventingUrlInjection() {
        assertEquals("", GutenbergUrls.canonicalText("84/../../evil"));
        assertEquals("", GutenbergUrls.canonicalText("http://evil.com"));
        assertEquals("", GutenbergUrls.ebookText("8 4"));
        assertEquals("", GutenbergUrls.canonicalText(null));
        assertEquals("", GutenbergUrls.canonicalText(""));
    }

    @Test
    void candidatesKeepSavedUrlFirstWithoutDuplicates() {
        String canonical = GutenbergUrls.canonicalText("11");
        List<String> urls = GutenbergUrls.candidates(canonical, "11");
        assertEquals(2, urls.size());
        assertEquals(canonical, urls.get(0));
    }

    @Test
    void zipFilesAreNotUsable() {
        assertFalse(GutenbergUrls.isUsablePlainText("https://x.org/book.ZIP"));
        assertFalse(GutenbergUrls.isUsablePlainText(null));
        assertFalse(GutenbergUrls.isUsablePlainText("  "));
        assertTrue(GutenbergUrls.isUsablePlainText("https://x.org/book.txt"));
        assertEquals(2, GutenbergUrls.candidates("https://x.org/book.zip", "5").size());
    }
}
