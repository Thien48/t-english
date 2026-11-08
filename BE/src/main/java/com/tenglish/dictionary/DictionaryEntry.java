package com.tenglish.dictionary;
public record DictionaryEntry(String term,String ipa,String meaningEn,String meaningVi,String meaningEs,String example,
        String sourceTitle,String sourceUrl,String licenseName,String licenseUrl,String translationSource,boolean partial,
        String searchedTerm,String resolvedTerm,String exampleTranslation,String partOfSpeech) {}
