package com.tenglish.ipa.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "ipa_sounds")
public class IpaSound {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 20)
    private String symbol;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private SoundCategory category;

    @Column(nullable = false)
    private String exampleWords;

    @Column(nullable = false, length = 1000)
    private String instructionEn;

    @Column(nullable = false, length = 1000)
    private String instructionVi;

    @Column(nullable = false, length = 1000)
    private String instructionEs;

    protected IpaSound() {}

    public Long getId() { return id; }
    public String getSymbol() { return symbol; }
    public SoundCategory getCategory() { return category; }
    public String getExampleWords() { return exampleWords; }
    public String getInstructionEn() { return instructionEn; }
    public String getInstructionVi() { return instructionVi; }
    public String getInstructionEs() { return instructionEs; }
}
