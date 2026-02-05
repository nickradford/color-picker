import "./App.css";
import { ColorPicker } from "./components/color-picker";

function App() {
  return (
    <main className=" bg-muted h-screen">
      <form className="border-r w-96  border-border bg-background h-screen px-4 py-8 space-y-2">
        <h1 className="text-muted-foreground text-3xl font-thin uppercase pb-8 tracking-widest">
          🌸 Color Picker
        </h1>
        <h2 className="text-muted-foreground uppercase font-thin">Text</h2>
        <div className="flex gap-4 border-border border px-4 py-2 rounded-lg bg-muted/50 justify-between">
          <label className="text-muted-foreground text-sm font-light">Color</label>
          <ColorPicker
            onColorChange={(color) => {
              console.log(color);
            }}
          />
        </div>
      </form>
    </main>
  );
}

export default App;
