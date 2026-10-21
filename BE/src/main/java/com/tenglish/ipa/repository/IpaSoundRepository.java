package com.tenglish.ipa.repository;

import com.tenglish.ipa.domain.IpaSound;
import com.tenglish.ipa.domain.SoundCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface IpaSoundRepository extends JpaRepository<IpaSound, Long> {
    List<IpaSound> findAllByOrderByIdAsc();
    List<IpaSound> findByCategoryOrderByIdAsc(SoundCategory category);
}
