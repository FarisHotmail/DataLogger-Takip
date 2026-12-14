import type React from 'react';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'iconify-icon': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      > & {
        icon: string;
        width?: string | number;
        height?: string | number;
        inline?: boolean;
        mode?: 'svg' | 'bg' | 'mask' | 'style';
        noobserver?: boolean;
      };
    }
  }
}

export {};
