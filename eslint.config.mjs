import {defineConfig} from 'eslint/config';
import eslint from '@eslint/js';
import typescript from 'typescript-eslint';
import angular from 'angular-eslint';

export default defineConfig(
    {
        files: ["**/*.ts"],
        extends: [
            eslint.configs.recommended,
            ...typescript.configs.recommended,
            ...typescript.configs.stylistic,
            ...angular.configs.tsRecommended,
        ],
        processor: angular.processInlineTemplates,
        rules: {
            // Components keep ChangeDetectionStrategy.Eager: moving them to OnPush changes when views update.
            "@angular-eslint/prefer-on-push-component-change-detection": "off",
            "@typescript-eslint/no-explicit-any": "off",
            "@angular-eslint/no-output-on-prefix": "warn",
            "@angular-eslint/prefer-standalone": "error",
            "@angular-eslint/directive-selector": [
                "error",
                {
                    type: "attribute",
                    prefix: "st",
                    style: "camelCase",
                },
            ],
            "@angular-eslint/component-selector": [
                "error",
                {
                    type: "element",
                    prefix: "st",
                    style: "kebab-case",
                },
            ],
        },
    },
    {
        files: ["**/*.html"],
        extends: [
            ...angular.configs.templateRecommended,
            ...angular.configs.templateAccessibility,
        ],
        rules: {
            "@angular-eslint/template/click-events-have-key-events": "warn",
            "@angular-eslint/template/interactive-supports-focus": "warn"
        },
    }
);
