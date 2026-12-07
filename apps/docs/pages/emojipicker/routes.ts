import { provideEmojiPicker } from '@exhaustive-ui/core/emojipicker';
import { emojibase } from '@exhaustive-ui/core/emojipicker/emojibase';
import { EmojiPickerDemo } from './';

export default [
    {
        path: '',
        component: EmojiPickerDemo,
        // the emojis of emojibase-data are imported per locale when a picker is shown
        providers: [provideEmojiPicker({ loader: emojibase() })]
    }
];
