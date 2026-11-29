/*
 * Copyright 2025 The Kubernetes Authors
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TestContext } from '../../test';
import ServiceList from './List';

const { mockResourceListView } = vi.hoisted(() => ({
  mockResourceListView: vi.fn(),
}));

vi.mock('../../lib/k8s/service', () => ({
  default: { kind: 'Service' },
}));

vi.mock('../common/LabelListItem', () => ({
  default: () => null,
}));

vi.mock('../common/Resource', () => ({
  MetadataDictGrid: () => null,
}));

vi.mock('../common/Resource/ResourceListView', () => ({
  default: (props: any) => {
    mockResourceListView(props);
    return null;
  },
}));

describe('ServiceList', () => {
  beforeEach(() => {
    mockResourceListView.mockReset();
  });

  it('handles services with undefined spec without throwing', () => {
    render(
      <TestContext>
        <ServiceList />
      </TestContext>
    );

    const props = mockResourceListView.mock.calls[0][0];
    const bareService = {
      kind: 'Service',
      apiVersion: 'v1',
      metadata: { name: 'bare-service', namespace: 'default' },
      getExternalAddresses: () => '',
      getFormattedPorts: () => [],
      getSelector: () => [],
    };

    const objectColumns = props.columns.filter((col: any) => typeof col === 'object');
    for (const col of objectColumns) {
      if (col.getValue) {
        expect(() => col.getValue(bareService)).not.toThrow();
      }
      if (col.render) {
        expect(() => col.render(bareService)).not.toThrow();
      }
    }

    const typeCol = objectColumns.find((col: any) => col.id === 'type');
    const clusterIPCol = objectColumns.find((col: any) => col.id === 'clusterIP');
    const selectorCol = objectColumns.find((col: any) => col.id === 'selector');

    expect(typeCol.getValue(bareService)).toBeUndefined();
    expect(clusterIPCol.getValue(bareService)).toBeUndefined();
    expect(selectorCol.render(bareService)).toBeNull();
  });
});
