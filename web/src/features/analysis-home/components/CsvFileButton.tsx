import { useRef } from 'react';

import { Button } from '#/components/ui/Button';

interface CsvFileButtonProps {
  onCsvSelected: (files: readonly File[]) => void;
}

export function CsvFileButton({ onCsvSelected }: CsvFileButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <input
        ref={inputRef}
        type='file'
        accept='.csv,text/csv'
        multiple
        hidden
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          // 同じファイルを続けて選んでも変更として扱われるよう，選択を空に戻す
          event.target.value = '';
          if (files.length > 0) onCsvSelected(files);
        }}
      />
      <Button onClick={() => inputRef.current?.click()}>CSVから解析</Button>
    </>
  );
}
