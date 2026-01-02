(function(Scratch) {
    'use strict';

    class SensingExpansion {
        constructor(runtime) {
            this.runtime = runtime;
        }

        getInfo() {
            return {
                id: 'sensingExpansion',
                name: 'Sensing Expansion',
                color1: '#5CB1D6',
                color2: '#4A9ECF',
                blocks: [
                    {
                        opcode: 'spritePressed',
                        blockType: Scratch.BlockType.BOOLEAN,
                        text: 'pressed [SPRITE]?',
                        arguments: {
                            SPRITE: { type: Scratch.ArgumentType.STRING, defaultValue: 'this sprite', menu: 'spritesMenu' }
                        }
                    },
                    {
                        opcode: 'mouseHeldOnSprite',
                        blockType: Scratch.BlockType.BOOLEAN,
                        text: 'mouse held down on [SPRITE]?',
                        arguments: {
                            SPRITE: { type: Scratch.ArgumentType.STRING, defaultValue: 'this sprite', menu: 'spritesMenu' }
                        }
                    },
                    {
                        opcode: 'distanceToNearest',
                        blockType: Scratch.BlockType.NUMBER,
                        text: 'distance to nearest [SPRITE]',
                        arguments: {
                            SPRITE: { type: Scratch.ArgumentType.STRING, defaultValue: 'this sprite', menu: 'spritesMenu' }
                        }
                    },
                    {
                        opcode: 'keyPressedFrame',
                        blockType: Scratch.BlockType.BOOLEAN,
                        text: 'key [KEY] pressed this frame?',
                        arguments: {
                            KEY: { type: Scratch.ArgumentType.STRING, defaultValue: 'space' }
                        }
                    },
                    {
                        opcode: 'touchingAnySprite',
                        blockType: Scratch.BlockType.BOOLEAN,
                        text: 'touching any [SPRITE]?',
                        arguments: {
                            SPRITE: { type: Scratch.ArgumentType.STRING, defaultValue: 'this sprite', menu: 'spritesMenu' }
                        }
                    },
                    {
                        opcode: 'timerSinceClick',
                        blockType: Scratch.BlockType.NUMBER,
                        text: 'timer since last click'
                    },
                    {
                        opcode: 'spriteMovedDistance',
                        blockType: Scratch.BlockType.NUMBER,
                        text: 'distance [DIRECTION] moved by [SPRITE]',
                        arguments: {
                            DIRECTION: { type: Scratch.ArgumentType.STRING, defaultValue: 'all', menu: 'directionMenu' },
                            SPRITE: { type: Scratch.ArgumentType.STRING, defaultValue: 'this sprite', menu: 'spritesMenu' }
                        }
                    }
                ],
                menus: {
                    spritesMenu: {
                        acceptReporters: true,
                        items: () => {
                            // Always return at least one item so the category shows
                            const sprites = this.runtime.targets.filter(t => t.isSprite).map(t => t.getName());
                            return sprites.length ? sprites : ['this sprite'];
                        }
                    },
                    directionMenu: {
                        items: ['x', 'y', 'all']
                    }
                }
            };
        }

        spritePressed(args, util) {
            const sprite = this._getSprite(args.SPRITE, util);
            if (!sprite) return false;
            const mouse = util.runtime.ioDevices.mouse;
            return mouse.isDown && this._isPointOverSprite(mouse._x, mouse._y, sprite);
        }

        mouseHeldOnSprite(args, util) {
            const sprite = this._getSprite(args.SPRITE, util);
            if (!sprite) return false;
            const mouse = util.runtime.ioDevices.mouse;
            return mouse.buttons[0] && this._isPointOverSprite(mouse._x, mouse._y, sprite);
        }

        distanceToNearest(args, util) {
            const targets = this._getAllSprites(args.SPRITE, util);
            if (!targets.length) return 0;
            const current = util.target;
            let minDist = Infinity;
            for (const t of targets) {
                if (t === current) continue;
                const dx = t.x - current.x;
                const dy = t.y - current.y;
                const dist = Math.sqrt(dx*dx + dy*dy);
                if (dist < minDist) minDist = dist;
            }
            return minDist === Infinity ? 0 : minDist;
        }

        keyPressedFrame(args, util) {
            const key = args.KEY.toLowerCase();
            const keyboard = util.runtime.ioDevices.keyboard;
            return keyboard.getKeyIsDown(key);
        }

        touchingAnySprite(args, util) {
            const targets = this._getAllSprites(args.SPRITE, util);
            const current = util.target;
            for (const t of targets) {
                if (t === current) continue;
                if (Math.abs(t.x - current.x) < (t.width + current.width)/2 &&
                    Math.abs(t.y - current.y) < (t.height + current.height)/2) return true;
            }
            return false;
        }

        timerSinceClick() {
            if (!this._lastClick) this._lastClick = Date.now();
            const now = Date.now();
            const diff = (now - this._lastClick)/1000;
            const mouse = Scratch.vm.ioDevices.mouse;
            if (mouse && mouse.isDown) this._lastClick = now;
            return diff;
        }

        spriteMovedDistance(args, util) {
            const sprite = this._getSprite(args.SPRITE, util);
            if (!sprite) return 0;
            if (!sprite._lastPos) sprite._lastPos = {x: sprite.x, y: sprite.y};
            const dx = sprite.x - sprite._lastPos.x;
            const dy = sprite.y - sprite._lastPos.y;
            let dist = 0;
            if (args.DIRECTION === 'x') dist = dx;
            else if (args.DIRECTION === 'y') dist = dy;
            else dist = Math.sqrt(dx*dx + dy*dy);
            sprite._lastPos = {x: sprite.x, y: sprite.y};
            return dist;
        }

        _getSprite(name, util) {
            if (name === 'this sprite') return util.target;
            return util.runtime.targets.find(t => t.isSprite && t.getName() === name);
        }

        _getAllSprites(name, util) {
            if (name === 'this sprite') return [util.target];
            return util.runtime.targets.filter(t => t.isSprite && t.getName() === name);
        }

        _isPointOverSprite(x, y, sprite) {
            const w = sprite.width/2;
            const h = sprite.height/2;
            return x > sprite.x - w && x < sprite.x + w &&
                   y > sprite.y - h && y < sprite.y + h;
        }
    }

})(Scratch);

if (typeof Scratch !== 'undefined') {
      Scratch.extensions.register(new SensingExpansion());
      console.log('✅ Sensing Expansion loaded!');
} else {
      console.error('Scratch not found. Load this in PenguinMod Studio.'); 
}