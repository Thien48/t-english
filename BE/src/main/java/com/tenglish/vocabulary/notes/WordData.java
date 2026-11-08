package com.tenglish.vocabulary.notes;

import java.net.URI;
import java.util.Locale;
import java.util.Set;
import tools.jackson.databind.JsonNode;

public final class WordData {
    private WordData() {}
    private static final Set<String> FIELDS = Set.of("term","ipa","meaningEn","meaningVi","meaningEs","example","sourceTitle","sourceUrl","licenseName","licenseUrl","translationSource","partOfSpeech");
    public record Input(String term, String ipa, String meaningEn, String meaningVi, String meaningEs,
                        String example, String sourceTitle, String sourceUrl, String licenseName, String licenseUrl, String translationSource, String partOfSpeech) {}
    public static String term(String raw) {
        if (raw == null) throw new IllegalArgumentException("English term is required.");
        String value = raw.strip().replace('’', '\'').replaceAll("\\s+", " ");
        if (value.length() > 80 || !value.matches("[A-Za-z]+(?:['-][A-Za-z]+)*(?: [A-Za-z]+(?:['-][A-Za-z]+)*){0,4}"))
            throw new IllegalArgumentException("Use one to five English words, up to 80 characters.");
        return value;
    }
    public static String normalized(String value) { return term(value).toLowerCase(Locale.ROOT); }
    public static Input parse(JsonNode body) {
        if (body == null || !body.isObject() || body.properties().stream().anyMatch(field -> !FIELDS.contains(field.getKey())))
            throw new IllegalArgumentException("Unsupported word fields.");
        var input = new Input(term(text(body,"term",80)), text(body,"ipa",160), text(body,"meaningEn",2000), text(body,"meaningVi",2000), text(body,"meaningEs",2000),
                text(body,"example",600), text(body,"sourceTitle",200), source(text(body,"sourceUrl",500)), text(body,"licenseName",120), source(text(body,"licenseUrl",500)), text(body,"translationSource",80), partOfSpeech(text(body,"partOfSpeech",80)));
        if (input.meaningEn().isBlank() && input.meaningVi().isBlank() && input.meaningEs().isBlank()) throw new IllegalArgumentException("A meaning is required.");
        return input;
    }
    private static String text(JsonNode body, String key, int limit) {
        var value = body.get(key);
        if (value == null) return "";
        if (!value.isString()) throw new IllegalArgumentException("Word fields must be text.");
        String result = value.stringValue().strip();
        if (result.length() > limit || result.matches("(?s).*[\\p{Cntrl}&&[^\\n\\r\\t]].*")) throw new IllegalArgumentException("Invalid word field length or characters.");
        return result;
    }
    public static String partOfSpeech(String raw) {
        String value = raw == null ? "" : raw.strip().toLowerCase(Locale.ROOT);
        if (!Set.of("", "noun", "proper noun", "verb", "auxiliary verb", "adjective", "adverb", "pronoun", "preposition", "conjunction", "interjection", "determiner", "article", "numeral", "particle", "phrase", "expression", "prefix", "suffix", "abbreviation").contains(value))
            throw new IllegalArgumentException("Unsupported part of speech.");
        return value;
    }
    public static String source(String value) {
        if (value.isEmpty()) return "";
        try {
            URI uri = URI.create(value);
            if (!"https".equals(uri.getScheme()) || uri.getUserInfo() != null || (uri.getPort() != -1 && uri.getPort() != 443)
                    || !Set.of("dictionaryapi.dev","api.dictionaryapi.dev","en.wiktionary.org","creativecommons.org","mymemory.translated.net").contains(uri.getHost())) throw new IllegalArgumentException();
            String encoded=uri.toASCIIString();
            if(encoded.length()>500)throw new IllegalArgumentException();
            return encoded;
        } catch (RuntimeException invalid) { throw new IllegalArgumentException("Unsupported source URL."); }
    }
}
