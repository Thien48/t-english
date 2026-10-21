package com.tenglish.ipa.service;

import com.tenglish.ipa.domain.IpaSound;
import com.tenglish.ipa.domain.SoundCategory;
import com.tenglish.ipa.dto.IpaSoundResponse;
import com.tenglish.ipa.repository.IpaSoundRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Arrays;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class IpaSoundService {
    private final IpaSoundRepository repository;

    public IpaSoundService(IpaSoundRepository repository) {
        this.repository = repository;
    }

    public List<IpaSoundResponse> findAll(SoundCategory category) {
        var sounds = category == null
                ? repository.findAllByOrderByIdAsc()
                : repository.findByCategoryOrderByIdAsc(category);
        return sounds.stream().map(this::toResponse).toList();
    }

    public IpaSoundResponse findById(Long id) {
        return repository.findById(id).map(this::toResponse)
                .orElseThrow(() -> new SoundNotFoundException(id));
    }

    private IpaSoundResponse toResponse(IpaSound sound) {
        return new IpaSoundResponse(sound.getId(), sound.getSymbol(), sound.getCategory(),
                Arrays.stream(sound.getExampleWords().split(",")).map(String::trim).toList(),
                new IpaSoundResponse.Instructions(sound.getInstructionEn(),
                        sound.getInstructionVi(), sound.getInstructionEs()));
    }
}
