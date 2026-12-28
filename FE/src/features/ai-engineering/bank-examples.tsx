import { ExternalLink } from "lucide-react";
import styles from "./guide.module.css";
import { TechnicalText, TechnicalParagraphs } from "./technical-text";

export function BankExamples() {
  return <section aria-labelledby="bank-examples-heading" className={styles.bankExamples}>
    <p className={styles.kicker}>Hiểu Attention qua ngữ cảnh</p>
    <h4 id="bank-examples-heading">Cùng từ bank, khác vị trí và ý nghĩa</h4>
    <p>Đừng chỉ nhìn từ đơn lẻ. Hãy nhìn những từ xung quanh và xem dữ kiện nào thực sự giúp phân biệt nghĩa.</p>
    <div className={styles.bankCases}>
      <article className={styles.bankCase}>
        <span className={styles.bankLabel}>01 · Ngữ cảnh chưa đủ</span>
        <p lang="en" className={styles.bankSentence}>I parked my car near the <strong>bank</strong> across from the <strong>bank</strong>.</p>
        <dl>
          <dt>Bank thứ nhất</dt><dd>“parked my car near” chỉ vị trí đỗ xe, không xác định là ngân hàng hay bờ sông.</dd>
          <dt>Bank thứ hai</dt><dd>“across from” cho biết quan hệ đối diện, không xác định loại địa điểm. Hai bank hoàn toàn có thể đều là ngân hàng.</dd>
        </dl>
        <p className={styles.bankTakeaway}><strong>Kết luận:</strong> không đủ dữ kiện để khẳng định nghĩa của từng bank. Nếu thông tin quan trọng, hãy hỏi thêm.</p>
        <details className={styles.studyDetails}><summary>Thêm ngữ cảnh để phân biệt</summary><p lang="en">I parked my car near the bank where I deposit money, across from the riverbank.</p><p>“Deposit money” gợi ngân hàng; “riverbank” chỉ bờ sông.</p></details>
      </article>
      <article className={styles.bankCase}>
        <span className={styles.bankLabel}>02 · Ngữ cảnh tạo khác biệt</span>
        <p lang="en" className={styles.bankSentence}>The <strong>bank</strong> was busy, so I waited on the <strong>bank</strong>.</p>
        <dl>
          <dt>Bank thứ nhất</dt><dd>“was busy” gợi một ngân hàng đông khách, nhưng cũng có thể là bờ sông đông người.</dd>
          <dt>Bank thứ hai</dt><dd>“waited on the bank” gợi việc đứng/chờ trên bờ sông (bank như một bề mặt/vị trí).</dd>
        </dl>
        <p className={styles.bankTakeaway}><strong>Kết luận:</strong> ngân hàng rồi bờ sông là một cách hiểu hợp lý, không phải nghĩa duy nhất chắc chắn. </p>
        <details className={styles.studyDetails}><summary>Thêm ngữ cảnh để phân biệt</summary><p lang="en">The bank was busy with customers, so I waited on the bank of the river.</p><p>“with customers” và “of the river” khiến cách hiểu hai nghĩa rõ ràng hơn.</p></details>
      </article>
    </div>
    <div className={styles.bankMechanism}>
      <strong>Vì sao Transformer xử lý được hai vị trí khác nhau?</strong>
      <ol>
        <li><TechnicalText moduleId="00" topic={1} text={"Hai từ bank có thể có cùng token ID (tùy tokenizer) nhưng nằm ở các vị trí khác nhau trong chuỗi."}/></li>
        <li><TechnicalText moduleId="00" topic={1} text={"Self-attention cho mỗi vị trí kết hợp thông tin từ các token được phép nhìn thấy; các lớp Transformer tạo hidden state theo ngữ cảnh, không gán cứng mỗi từ một nghĩa."}/></li>
        <li><TechnicalText moduleId="00" topic={1} text={"Với decoder-only LLM, bank thứ nhất không trực tiếp nhìn được “was busy” ở phía sau nó. Khi sinh bản dịch sau khi nhận cả câu, vị trí sinh output có thể sử dụng toàn bộ prompt đã có, gồm cả các từ sau bank thứ nhất."}/></li>
      </ol>
      <TechnicalParagraphs className={styles.caseNote} moduleId="00" topic={1} text="Các cụm từ được nêu là dấu hiệu ngôn ngữ để minh họa, không phải attention weights đã đo từ model. Attention không tự bảo đảm hiểu đúng hay kiểm chứng sự thật."/>
      <a className={styles.textLink} href="https://huggingface.co/learn/llm-course/chapter1/5" target="_blank" rel="noreferrer">Nguồn · Causal language modeling <ExternalLink size={15} aria-hidden="true" /></a>
    </div>
  </section>;
}
