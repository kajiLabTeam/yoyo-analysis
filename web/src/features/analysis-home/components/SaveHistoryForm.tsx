import { useState } from 'react';
import type { FormEvent } from 'react';

import { Card } from '#/components/ui/Card';
import { css } from '#/styled-system/css';

import type { AnalysisResult } from '../analysisSchema';
import { useHistorySave } from '../hooks/useHistorySave';
import type { SensorSample } from '../types';
import { ErrorMessage } from './ErrorMessage';

interface SaveHistoryFormProps {
  result: AnalysisResult;
  samples: readonly SensorSample[];
}

export function SaveHistoryForm({ result, samples }: SaveHistoryFormProps) {
  const [userName, setUserName] = useState('');
  const { state, save } = useHistorySave();
  const isSaving = state.status === 'saving';
  const isSaved = state.status === 'saved';
  const canSave = userName.trim() !== '' && !isSaving && !isSaved;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canSave) return;
    save({ result, samples, userName });
  }

  return (
    <Card>
      <h3 className={css({ fontSize: '20px', fontWeight: '700', marginBottom: '12px' })}>
        履歴に保存（管理者のみ）
      </h3>
      <form onSubmit={handleSubmit}>
        <label htmlFor='userNameInput' className={css({ display: 'block', fontSize: '14px' })}>
          ユーザ名
        </label>
        <input
          id='userNameInput'
          type='text'
          maxLength={100}
          value={userName}
          disabled={isSaved}
          onChange={(event) => setUserName(event.target.value)}
          className={css({
            width: '100%',
            maxWidth: '320px',
            margin: '8px 0 12px',
            padding: '8px 12px',
            fontSize: '15px',
            border: '1px solid #d1d5db',
            borderRadius: '8px',
          })}
        />
        <div>
          <button
            type='submit'
            disabled={!canSave}
            className={css({
              padding: '10px 20px',
              fontSize: '15px',
              fontWeight: '600',
              color: '#fff',
              backgroundColor: '#2563eb',
              borderRadius: '10px',
              cursor: 'pointer',
              '&:disabled': { backgroundColor: '#9ca3af', cursor: 'not-allowed' },
            })}
          >
            {isSaving ? '保存中…' : '保存する'}
          </button>
        </div>
      </form>
      {isSaved && <p className={css({ marginTop: '12px', color: '#15803d' })}>保存しました．</p>}
      {state.status === 'failed' && <ErrorMessage message={state.message} />}
    </Card>
  );
}
