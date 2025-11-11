import styles from './InstructionsPage.module.css';

function InstructionsPage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Anleitung</h1>
      
      <section className={styles.section}>
        <h2>Wie funktioniert chrüzwiis?</h2>
        <p>
          chrüzwiis ist ein tägliches Kreuzworträtsel auf Deutsch. Jeden Tag erscheint ein neues Rätsel,
          das Sie direkt im Browser lösen können.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Spielanleitung</h2>
        <ul>
          <li>Klicken Sie auf eine Zelle im Raster, um diese auszuwählen.</li>
          <li>Geben Sie Buchstaben über Ihre Tastatur ein.</li>
          <li>Verwenden Sie die Pfeiltasten zur Navigation zwischen den Zellen.</li>
          <li>Drücken Sie die Rücktaste (Backspace), um einen Buchstaben zu löschen.</li>
          <li>Die Hinweise befinden sich direkt in den Rätselzellen.</li>
        </ul>
      </section>

      <section className={styles.section}>
        <h2>Validierung</h2>
        <p>
          Sobald Sie ein Wort vollständig ausgefüllt haben, wird es automatisch überprüft:
        </p>
        <ul>
          <li><strong>Grün:</strong> Der Buchstabe ist korrekt.</li>
          <li><strong>Rot:</strong> Der Buchstabe ist falsch.</li>
        </ul>
      </section>

      <section className={styles.section}>
        <h2>Lösungswort</h2>
        <p>
          Bestimmte Zellen im Rätsel sind markiert und ergeben zusammen das 8-stellige Lösungswort.
          Dieses wird automatisch unten angezeigt, sobald Sie die entsprechenden Buchstaben eingeben.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Kategorien</h2>
        <p>
          Wählen Sie zwischen verschiedenen Kategorien:
        </p>
        <ul>
          <li>Allgemein</li>
          <li>Kunst & Kultur</li>
          <li>Natur & Umwelt</li>
          <li>Technologie & Medien</li>
        </ul>
        <p className={styles.note}>
          ✓ Gelöste Kategorien werden mit einem grünen Häkchen markiert.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Datenschutz & Speicherung</h2>
        <p>
          Dein Fortschritt wird lokal im Browser gespeichert (keine Cookies oder Tracking).
          Die Daten bleiben auf deinem Gerät und werden nicht an externe Server gesendet.
        </p>
        <ul>
          <li>Fortschritt wird automatisch nach jeder Eingabe gespeichert</li>
          <li>Jede Kategorie speichert den Fortschritt separat</li>
          <li>Alte Rätsel werden nach 7 Tagen automatisch gelöscht</li>
          <li>Bei einem neuen Tag erscheint ein neues Rätsel</li>
        </ul>
      </section>
    </div>
  );
}

export default InstructionsPage;
