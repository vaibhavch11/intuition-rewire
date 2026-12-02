// Builds "Try it yourself" programs from a problem spec, in Java, C++ and Python.
//
// A spec (content/practice/<course>.json, keyed by lesson slug) describes the function
// to write and its examples:
//   { "describe": "One line on what to return.",
//     "fn": "twoSum",                    // Java / C++ name; Python gets snake_case ("two_sum") unless "py" is given
//     "params": [["nums", "int[]"], ["target", "int"]],
//     "returns": "int[]",                // or "void" with "show": "<param>" to print a changed input
//     "order": "any" | "any-deep",       // the answer's order doesn't matter (outer list / every level)
//     "examples": [[[2, 7, 11, 15], 9, [0, 1]]] }   // arguments..., expected answer
// A design problem (a class with several methods) uses "design" instead of "fn":
//   { "design": "MinStack", "ctor": [["capacity", "int"]], "methods": { "push": [[["x", "int"]], "void"], ... },
//     "pyMethods": { "isEmpty": "is_empty" },   // optional: Python's own name for a method
//     "examples": [ { "ctor": [3], "calls": [["push", [5]], ["getMin", [], 5]] } ] }
//
// Types: int long double bool string char int[] long[] double[] char[] string[] bool[] int[][] char[][] string[][]
//        List<int> List<long> List<double> List<string> List<bool> List<List<int>> List<List<string>> ListNode TreeNode
//        ListNode[] (several linked lists)
//        TreeRef: a node inside another argument's tree. As a parameter it's written ["p", "TreeRef", "root"]
//        and its example value is the node's value; as a return type, the answer node's value is printed.
//        TreeInorder (return type only): a tree answer printed as its in-order values, when several shapes are right.
//        ListRef (return type only): a node inside a linked-list argument; its value is printed (or null).
//        GraphNode: an undirected graph as an adjacency list, [[2, 4], [1, 3], ...] (node 1 first); the start node is node 1.

export const LANGUAGES = ["java", "cpp", "python"];

export const snake = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1_$2").replace(/([A-Z])([A-Z][a-z])/g, "$1_$2").toLowerCase();

// ------------------------------------------------------------------ types
const JAVA = {
  int: "int", long: "long", double: "double", bool: "boolean", string: "String", char: "char", void: "void",
  "int[]": "int[]", "long[]": "long[]", "double[]": "double[]", "char[]": "char[]", "string[]": "String[]", "bool[]": "boolean[]",
  "int[][]": "int[][]", "char[][]": "char[][]", "string[][]": "String[][]",
  "List<int>": "List<Integer>", "List<long>": "List<Long>", "List<double>": "List<Double>", "List<string>": "List<String>",
  "List<bool>": "List<Boolean>", "List<List<int>>": "List<List<Integer>>", "List<List<string>>": "List<List<String>>",
  ListNode: "ListNode", TreeNode: "TreeNode", "ListNode[]": "ListNode[]", TreeRef: "TreeNode", TreeInorder: "TreeNode", GraphNode: "Node", ListRef: "ListNode",
};
const CPP = {
  int: "int", long: "long long", double: "double", bool: "bool", string: "string", char: "char", void: "void",
  "int[]": "vector<int>", "long[]": "vector<long long>", "double[]": "vector<double>", "char[]": "vector<char>",
  "string[]": "vector<string>", "bool[]": "vector<bool>", "int[][]": "vector<vector<int>>", "char[][]": "vector<vector<char>>",
  "string[][]": "vector<vector<string>>", "List<int>": "vector<int>", "List<long>": "vector<long long>",
  "List<double>": "vector<double>", "List<string>": "vector<string>", "List<bool>": "vector<bool>",
  "List<List<int>>": "vector<vector<int>>", "List<List<string>>": "vector<vector<string>>",
  ListNode: "ListNode*", TreeNode: "TreeNode*", "ListNode[]": "vector<ListNode*>", TreeRef: "TreeNode*", TreeInorder: "TreeNode*", GraphNode: "Node*", ListRef: "ListNode*",
};
const isScalar = (t) => ["int", "long", "double", "bool", "string", "char"].includes(t);
const isNode = (t) => t === "ListNode" || t === "ListRef" || t === "TreeNode" || t === "TreeRef" || t === "TreeInorder" || t === "GraphNode";
const elementType = (t) => (t.endsWith("[]") ? t.slice(0, -2) : t.startsWith("List<") ? t.slice(5, -1) : null);

export function javaType(t) {
  if (!(t in JAVA)) throw new Error(`unknown type ${t}`);
  return JAVA[t];
}
export function cppType(t, asParam = false) {
  if (!(t in CPP)) throw new Error(`unknown type ${t}`);
  // Containers and strings are passed by reference, as the lessons write them.
  return asParam && (CPP[t].startsWith("vector") || t === "string") ? `${CPP[t]}&` : CPP[t];
}

// ------------------------------------------------------------------ literals
const q = (s) => `"${String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
const ch = (c) => `'${c === "'" ? "\\'" : c === "\\" ? "\\\\" : c}'`;
const treeText = (v) => `[${v.map((x) => (x === null ? "null" : x)).join(", ")}]`;
const graphText = (v) => `[${v.map((row) => `[${row.join(", ")}]`).join(", ")}]`;

function javaLiteral(t, v) {
  if (v === null) return "null";
  if (t === "string") return q(v);
  if (t === "char") return ch(v);
  if (t === "bool") return String(v);
  if (t === "long") return `${v}L`;
  if (t === "double") return Number.isInteger(v) ? `${v}.0` : String(v);
  if (t === "int") return String(v);
  if (t === "ListNode" && !Array.isArray(v)) return `buildCycle(${q(treeText(v.values))}, ${v.pos})`;
  if (t === "ListNode") return `buildList(${q(treeText(v))})`;
  if (t === "TreeNode") return `buildTree(${q(treeText(v))})`;
  if (t === "GraphNode") return `buildGraph(${q(graphText(v))})`;
  const e = elementType(t);
  if (t.startsWith("List<")) {
    return `new ArrayList<>(Arrays.asList(${v.map((x) => javaLiteral(e, x)).join(", ")}))`;
  }
  // An array: the braces form, valid in a declaration.
  return `{${v.map((x) => javaArrayItem(e, x)).join(", ")}}`;
}
const javaArrayItem = (t, v) => (t.endsWith("[]") ? `{${v.map((x) => javaArrayItem(t.slice(0, -2), x)).join(", ")}}` : javaLiteral(t, v));

function cppLiteral(t, v) {
  if (v === null) return "nullptr";
  if (t === "string") return q(v);
  if (t === "char") return ch(v);
  if (t === "bool") return String(v);
  if (t === "long") return `${v}LL`;
  if (t === "double") return Number.isInteger(v) ? `${v}.0` : String(v);
  if (t === "int") return String(v);
  if (t === "ListNode" && !Array.isArray(v)) return `buildCycle(${q(treeText(v.values))}, ${v.pos})`;
  if (t === "ListNode") return `buildList(${q(treeText(v))})`;
  if (t === "TreeNode") return `buildTree(${q(treeText(v))})`;
  if (t === "GraphNode") return `buildGraph(${q(graphText(v))})`;
  const e = elementType(t);
  return `{${v.map((x) => cppLiteral(e, x)).join(", ")}}`;
}

function pyLiteral(t, v) {
  if (v === null) return "None";
  if (t === "string" || t === "char") return q(v);
  if (t === "bool") return v ? "True" : "False";
  if (t === "double") return Number.isInteger(v) ? `${v}.0` : String(v);
  if (t === "int" || t === "long") return String(v);
  if (t === "ListNode" && !Array.isArray(v)) return `build_cycle(${q(treeText(v.values))}, ${v.pos})`;
  if (t === "ListNode") return `build_list(${q(treeText(v))})`;
  if (t === "TreeNode") return `build_tree(${q(treeText(v))})`;
  if (t === "GraphNode") return `build_graph(${q(graphText(v))})`;
  const e = elementType(t);
  return `[${v.map((x) => pyLiteral(e, x)).join(", ")}]`;
}

// ------------------------------------------------------------------ how answers print (must match each language's show())
function display(lang, t, v) {
  if (t === "TreeRef" || t === "ListRef") return v === null || v === undefined ? "null" : String(v);
  if (t === "TreeInorder") return `[${(v ?? []).join(", ")}]`;
  if (t === "GraphNode") return `[${(v ?? []).map((row) => `[${row.join(", ")}]`).join(", ")}]`;
  if (isNode(t)) return t === "TreeNode" ? treeText(v ?? []) : `[${(v ?? []).join(", ")}]`;
  if (v === null || v === undefined) return lang === "python" ? "None" : "null";
  if (t === "string") return `"${v}"`;
  if (t === "char") return lang === "python" ? `"${v}"` : `'${v}'`;
  if (t === "bool") return lang === "python" ? (v ? "True" : "False") : String(v);
  if (t === "double") return Number(v).toFixed(5);
  if (t === "int" || t === "long") return String(v);
  const e = elementType(t);
  return `[${v.map((x) => display(lang, e, x)).join(", ")}]`;
}

/** Order-free answers are sorted before printing, the same way in every language: lists item by item. */
function compareValues(a, b) {
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "string" && typeof b === "string") return a < b ? -1 : a > b ? 1 : 0;
  if (Array.isArray(a) && Array.isArray(b)) {
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      const c = compareValues(a[i], b[i]);
      if (c) return c;
    }
    return a.length - b.length;
  }
  return 0;
}
function normalise(v, deep) {
  if (!Array.isArray(v)) return v;
  const items = deep ? v.map((x) => normalise(x, true)) : v.slice();
  return items.sort(compareValues);
}

// ------------------------------------------------------------------ shared helper code
const JAVA_LISTNODE = `// A node in a singly linked list (already written for you).
class ListNode {
    int val;
    ListNode next;

    ListNode(int val) {
        this.val = val;
    }

    ListNode(int val, ListNode next) {
        this.val = val;
        this.next = next;
    }
}
`;
const JAVA_TREENODE = `// A node in a binary tree (already written for you).
class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;

    TreeNode(int val) {
        this.val = val;
    }

    TreeNode(int val, TreeNode left, TreeNode right) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}
`;
const CPP_LISTNODE = `// A node in a singly linked list (already written for you).
struct ListNode {
    int val;
    ListNode* next;

    ListNode(int val) : val(val), next(nullptr) {}
    ListNode(int val, ListNode* next) : val(val), next(next) {}
};
`;
const CPP_TREENODE = `// A node in a binary tree (already written for you).
struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;

    TreeNode(int val) : val(val), left(nullptr), right(nullptr) {}
    TreeNode(int val, TreeNode* left, TreeNode* right) : val(val), left(left), right(right) {}
};
`;
const JAVA_GRAPHNODE = `// A node in an undirected graph (already written for you).
class Node {
    public int val;
    public List<Node> neighbors;

    public Node(int val) {
        this.val = val;
        this.neighbors = new ArrayList<>();
    }
}
`;
const CPP_GRAPHNODE = `// A node in an undirected graph (already written for you).
struct Node {
    int val;
    vector<Node*> neighbors;

    Node(int val) : val(val) {}
};
`;
const PY_GRAPHNODE = `# A node in an undirected graph (already written for you).
class Node:
    def __init__(self, val=0, neighbors=None):
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []
`;
const PY_LISTNODE = `# A node in a singly linked list (already written for you).
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next
`;
const PY_TREENODE = `# A node in a binary tree (already written for you).
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
`;

function javaHelpers(uses) {
  let out = `
    // Turns an answer into text, like [0, 1] or "abc".
    static String show(Object x) {
        if (x == null) return "null";
        if (x instanceof String) return "\\"" + x + "\\"";
        if (x instanceof Character) return "'" + x + "'";
        if (x instanceof Double) return String.format("%.5f", (Double) x);
        if (x instanceof int[]) return Arrays.toString((int[]) x);
        if (x instanceof long[]) return Arrays.toString((long[]) x);
        if (x instanceof boolean[]) return Arrays.toString((boolean[]) x);
        if (x instanceof char[]) return show(new String((char[]) x).chars().mapToObj(c -> (char) c).toList());
        if (x instanceof double[]) return show(Arrays.stream((double[]) x).boxed().toList());
        if (x instanceof Object[]) return show(Arrays.asList((Object[]) x));
        if (x instanceof Iterable) {
            List<String> parts = new ArrayList<>();
            for (Object item : (Iterable<?>) x) parts.add(show(item));
            return "[" + String.join(", ", parts) + "]";
        }
        return String.valueOf(x);
    }
`;
  if (uses.has("ListNode")) out += `
    static String show(ListNode head) {
        List<Integer> values = new ArrayList<>();
        for (ListNode node = head; node != null; node = node.next) values.add(node.val);
        return values.toString();
    }
`;
  if (uses.has("TreeNode")) out += `
    static String show(TreeNode root) {
        List<String> values = new ArrayList<>();
        Queue<TreeNode> queue = new LinkedList<>();
        queue.add(root);
        while (!queue.isEmpty()) {
            TreeNode node = queue.poll();
            values.add(node == null ? "null" : String.valueOf(node.val));
            if (node != null) {
                queue.add(node.left);
                queue.add(node.right);
            }
        }
        while (!values.isEmpty() && values.get(values.size() - 1).equals("null")) values.remove(values.size() - 1);
        return "[" + String.join(", ", values) + "]";
    }
`;
  if (uses.has("sort")) out += `
    // Sorts an answer whose order doesn't matter, so it can be compared with the expected one.
    static Object sorted(Object x, boolean deep) {
        List<Object> items = asList(x);
        if (items == null) return x;
        if (deep) items.replaceAll(item -> sorted(item, true));
        items.sort(Main::compare);
        return items;
    }

    static List<Object> asList(Object x) {
        if (x instanceof int[]) return new ArrayList<>(Arrays.stream((int[]) x).boxed().toList());
        if (x instanceof Object[]) return new ArrayList<>(Arrays.asList((Object[]) x));
        if (x instanceof List) return new ArrayList<>((List<?>) x);
        return null;
    }

    // Numbers by value, text alphabetically, lists item by item.
    static int compare(Object a, Object b) {
        if (a instanceof Number && b instanceof Number) return Double.compare(((Number) a).doubleValue(), ((Number) b).doubleValue());
        if (a instanceof String && b instanceof String) return ((String) a).compareTo((String) b);
        List<Object> x = asList(a), y = asList(b);
        if (x == null || y == null) return 0;
        for (int i = 0; i < Math.min(x.size(), y.size()); i++) {
            int c = compare(x.get(i), y.get(i));
            if (c != 0) return c;
        }
        return Integer.compare(x.size(), y.size());
    }
`;
  if (uses.has("ListNode")) out += `
    // Builds a linked list from text like "[1, 2, 3]".
    static ListNode buildList(String text) {
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;
        for (String part : text.replaceAll("[\\\\[\\\\] ]", "").split(",")) {
            if (part.isEmpty()) continue;
            tail.next = new ListNode(Integer.parseInt(part));
            tail = tail.next;
        }
        return dummy.next;
    }
`;
  if (uses.has("cycle")) out += `
    // Builds a linked list whose last node links back to the node at index pos (-1: no loop).
    static ListNode buildCycle(String text, int pos) {
        ListNode head = buildList(text);
        if (head == null || pos < 0) return head;
        ListNode target = head;
        for (int i = 0; i < pos; i++) target = target.next;
        ListNode tail = head;
        while (tail.next != null) tail = tail.next;
        tail.next = target;
        return head;
    }
`;
  if (uses.has("GraphNode")) out += `
    // Builds a graph from an adjacency list like "[[2, 4], [1, 3], ...]" and returns node 1.
    static Node buildGraph(String text) {
        String body = text.replace(" ", "");
        if (body.equals("[]")) return null;
        String[] rows = body.substring(2, body.length() - 2).split("\\\\],\\\\[", -1);
        Node[] nodes = new Node[rows.length + 1];
        for (int i = 1; i <= rows.length; i++) nodes[i] = new Node(i);
        for (int i = 1; i <= rows.length; i++) {
            if (rows[i - 1].isEmpty()) continue;
            for (String part : rows[i - 1].split(",")) nodes[i].neighbors.add(nodes[Integer.parseInt(part)]);
        }
        return nodes[1];
    }

    // Writes a graph back as an adjacency list, node 1 first.
    static String showGraph(Node start) {
        if (start == null) return "[]";
        Map<Integer, Node> seen = new TreeMap<>();
        Deque<Node> queue = new ArrayDeque<>();
        queue.add(start);
        seen.put(start.val, start);
        while (!queue.isEmpty()) {
            for (Node next : queue.poll().neighbors) {
                if (!seen.containsKey(next.val)) {
                    seen.put(next.val, next);
                    queue.add(next);
                }
            }
        }
        List<String> rows = new ArrayList<>();
        for (Node node : seen.values()) {
            List<Integer> values = new ArrayList<>();
            for (Node next : node.neighbors) values.add(next.val);
            rows.add(values.toString());
        }
        return "[" + String.join(", ", rows) + "]";
    }
`;
  if (uses.has("inorder")) out += `
    // The tree's values in order: left subtree, node, right subtree.
    static List<Integer> inorder(TreeNode node) {
        List<Integer> values = new ArrayList<>();
        if (node == null) return values;
        values.addAll(inorder(node.left));
        values.add(node.val);
        values.addAll(inorder(node.right));
        return values;
    }
`;
  if (uses.has("treeref")) out += `
    // Finds the node holding value in the tree (null if it isn't there).
    static TreeNode findNode(TreeNode node, int value) {
        if (node == null || node.val == value) return node;
        TreeNode left = findNode(node.left, value);
        return left != null ? left : findNode(node.right, value);
    }

    // Prints just a node's value.
    static String nodeValue(TreeNode node) {
        return node == null ? "null" : String.valueOf(node.val);
    }
`;
  if (uses.has("listref")) out += `
    // Prints just a node's value.
    static String nodeValue(ListNode node) {
        return node == null ? "null" : String.valueOf(node.val);
    }
`;
  if (uses.has("TreeNode")) out += `
    // Builds a binary tree from level-order text like "[3, 9, 20, null, null, 15, 7]".
    static TreeNode buildTree(String text) {
        String[] parts = text.replaceAll("[\\\\[\\\\] ]", "").split(",");
        if (parts[0].isEmpty() || parts[0].equals("null")) return null;
        TreeNode root = new TreeNode(Integer.parseInt(parts[0]));
        Queue<TreeNode> queue = new LinkedList<>();
        queue.add(root);
        int i = 1;
        while (!queue.isEmpty() && i < parts.length) {
            TreeNode node = queue.poll();
            if (i < parts.length && !parts[i].equals("null")) {
                node.left = new TreeNode(Integer.parseInt(parts[i]));
                queue.add(node.left);
            }
            i++;
            if (i < parts.length && !parts[i].equals("null")) {
                node.right = new TreeNode(Integer.parseInt(parts[i]));
                queue.add(node.right);
            }
            i++;
        }
        return root;
    }
`;
  return out;
}

function cppHelpers(uses) {
  let out = `// Turns an answer into text, like [0, 1] or "abc".
string show(int x) { return to_string(x); }
string show(long long x) { return to_string(x); }
string show(double x) { char text[64]; snprintf(text, sizeof text, "%.5f", x); return text; }
string show(bool x) { return x ? "true" : "false"; }
string show(char x) { return string("'") + x + "'"; }
string show(const string& x) { return "\\"" + x + "\\""; }
string show(const char* x) { return show(string(x)); }
`;
  if (uses.has("ListNode")) out += `string show(ListNode* head) {
    string text = "[";
    for (ListNode* node = head; node != nullptr; node = node->next) {
        if (node != head) text += ", ";
        text += to_string(node->val);
    }
    return text + "]";
}
`;
  if (uses.has("TreeNode")) out += `string show(TreeNode* root) {
    vector<string> values;
    queue<TreeNode*> pending;
    pending.push(root);
    while (!pending.empty()) {
        TreeNode* node = pending.front();
        pending.pop();
        values.push_back(node == nullptr ? "null" : to_string(node->val));
        if (node != nullptr) {
            pending.push(node->left);
            pending.push(node->right);
        }
    }
    while (!values.empty() && values.back() == "null") values.pop_back();
    string text = "[";
    for (size_t i = 0; i < values.size(); i++) text += (i ? ", " : "") + values[i];
    return text + "]";
}
`;
  out += `template <typename T>
string show(const vector<T>& items) {
    string text = "[";
    for (size_t i = 0; i < items.size(); i++) {
        if (i > 0) text += ", ";
        text += show(static_cast<T>(items[i]));
    }
    return text + "]";
}
`;
  if (uses.has("sort")) out += `
// Sorts an answer whose order doesn't matter, so it can be compared with the expected one.
template <typename T> T sorted(T x, bool) { return x; }
template <typename T>
vector<T> sorted(vector<T> items, bool deep) {
    if (deep) for (auto& item : items) item = sorted(item, true);
    sort(items.begin(), items.end());
    return items;
}
`;
  if (uses.has("ListNode")) out += `
// Builds a linked list from text like "[1, 2, 3]".
ListNode* buildList(string text) {
    for (char& c : text) if (c == '[' || c == ']' || c == ',') c = ' ';
    stringstream in(text);
    ListNode dummy(0);
    ListNode* tail = &dummy;
    int value;
    while (in >> value) {
        tail->next = new ListNode(value);
        tail = tail->next;
    }
    return dummy.next;
}
`;
  if (uses.has("cycle")) out += `
// Builds a linked list whose last node links back to the node at index pos (-1: no loop).
ListNode* buildCycle(string text, int pos) {
    ListNode* head = buildList(text);
    if (head == nullptr || pos < 0) return head;
    ListNode* target = head;
    for (int i = 0; i < pos; i++) target = target->next;
    ListNode* tail = head;
    while (tail->next != nullptr) tail = tail->next;
    tail->next = target;
    return head;
}
`;
  if (uses.has("GraphNode")) out += `
// Builds a graph from an adjacency list like "[[2, 4], [1, 3], ...]" and returns node 1.
Node* buildGraph(string text) {
    string body;
    for (char c : text) if (c != ' ') body += c;
    if (body == "[]") return nullptr;
    body = body.substr(1, body.size() - 2);
    vector<vector<int>> rows;
    size_t i = 0;
    while (i < body.size()) {
        size_t close = body.find(']', i);
        string row = body.substr(i + 1, close - i - 1);
        vector<int> values;
        stringstream in(row);
        string part;
        while (getline(in, part, ',')) if (!part.empty()) values.push_back(stoi(part));
        rows.push_back(values);
        i = close + 2;
    }
    vector<Node*> nodes(rows.size() + 1);
    for (size_t k = 1; k <= rows.size(); k++) nodes[k] = new Node(k);
    for (size_t k = 1; k <= rows.size(); k++)
        for (int value : rows[k - 1]) nodes[k]->neighbors.push_back(nodes[value]);
    return nodes[1];
}

// Writes a graph back as an adjacency list, node 1 first.
string showGraph(Node* start) {
    if (start == nullptr) return "[]";
    map<int, Node*> seen;
    queue<Node*> pending;
    pending.push(start);
    seen[start->val] = start;
    while (!pending.empty()) {
        Node* node = pending.front();
        pending.pop();
        for (Node* next : node->neighbors) {
            if (!seen.count(next->val)) {
                seen[next->val] = next;
                pending.push(next);
            }
        }
    }
    string text = "[";
    bool first = true;
    for (auto& entry : seen) {
        if (!first) text += ", ";
        first = false;
        vector<int> values;
        for (Node* next : entry.second->neighbors) values.push_back(next->val);
        text += show(values);
    }
    return text + "]";
}
`;
  if (uses.has("inorder")) out += `
// The tree's values in order: left subtree, node, right subtree.
vector<int> inorder(TreeNode* node) {
    if (node == nullptr) return {};
    vector<int> values = inorder(node->left);
    values.push_back(node->val);
    for (int value : inorder(node->right)) values.push_back(value);
    return values;
}
`;
  if (uses.has("treeref")) out += `
// Finds the node holding value in the tree (nullptr if it isn't there).
TreeNode* findNode(TreeNode* node, int value) {
    if (node == nullptr || node->val == value) return node;
    TreeNode* left = findNode(node->left, value);
    return left != nullptr ? left : findNode(node->right, value);
}

// Prints just a node's value.
string nodeValue(TreeNode* node) {
    return node == nullptr ? "null" : to_string(node->val);
}
`;
  if (uses.has("listref")) out += `
// Prints just a node's value.
string nodeValue(ListNode* node) {
    return node == nullptr ? "null" : to_string(node->val);
}
`;
  if (uses.has("TreeNode")) out += `
// Builds a binary tree from level-order text like "[3, 9, 20, null, null, 15, 7]".
TreeNode* buildTree(string text) {
    for (char& c : text) if (c == '[' || c == ']' || c == ',') c = ' ';
    stringstream in(text);
    vector<string> parts;
    string part;
    while (in >> part) parts.push_back(part);
    if (parts.empty() || parts[0] == "null") return nullptr;
    TreeNode* root = new TreeNode(stoi(parts[0]));
    queue<TreeNode*> pending;
    pending.push(root);
    size_t i = 1;
    while (!pending.empty() && i < parts.size()) {
        TreeNode* node = pending.front();
        pending.pop();
        if (i < parts.size() && parts[i] != "null") {
            node->left = new TreeNode(stoi(parts[i]));
            pending.push(node->left);
        }
        i++;
        if (i < parts.size() && parts[i] != "null") {
            node->right = new TreeNode(stoi(parts[i]));
            pending.push(node->right);
        }
        i++;
    }
    return root;
}
`;
  return out;
}

function pyHelpers(uses) {
  let out = `def show(x):
    """Turns an answer into text, like [0, 1] or "abc"."""
    if isinstance(x, bool):
        return str(x)
    if isinstance(x, str):
        return '"' + x + '"'
    if isinstance(x, float):
        return f"{x:.5f}"
    if isinstance(x, (list, tuple)):
        return "[" + ", ".join(show(item) for item in x) + "]"
    return str(x)
`;
  if (uses.has("ListNode")) out += `

def show_list(head):
    """Turns a linked list into text like [1, 2, 3]."""
    values = []
    while head is not None:
        values.append(str(head.val))
        head = head.next
    return "[" + ", ".join(values) + "]"
`;
  if (uses.has("TreeNode")) out += `

def show_tree(root):
    """Turns a binary tree into level-order text like [3, 9, 20, null, null, 15, 7]."""
    values, queue = [], [root]
    while queue:
        node = queue.pop(0)
        values.append("null" if node is None else str(node.val))
        if node is not None:
            queue.append(node.left)
            queue.append(node.right)
    while values and values[-1] == "null":
        values.pop()
    return "[" + ", ".join(values) + "]"
`;
  if (uses.has("sort")) out += `

def sorted_answer(x, deep):
    """Sorts an answer whose order doesn't matter, so it can be compared with the expected one."""
    if not isinstance(x, (list, tuple)):
        return x
    items = [sorted_answer(item, True) if deep else item for item in x]
    return sorted(items)
`;
  if (uses.has("ListNode")) out += `

def build_list(text):
    """Builds a linked list from text like "[1, 2, 3]"."""
    dummy = tail = ListNode()
    for part in text.strip("[]").split(","):
        if part.strip():
            tail.next = ListNode(int(part))
            tail = tail.next
    return dummy.next
`;
  if (uses.has("cycle")) out += `

def build_cycle(text, pos):
    """Builds a linked list whose last node links back to the node at index pos (-1: no loop)."""
    head = build_list(text)
    if head is None or pos < 0:
        return head
    target = head
    for _ in range(pos):
        target = target.next
    tail = head
    while tail.next is not None:
        tail = tail.next
    tail.next = target
    return head
`;
  if (uses.has("GraphNode")) out += `

def build_graph(text):
    """Builds a graph from an adjacency list like "[[2, 4], [1, 3], ...]" and returns node 1."""
    import json
    rows = json.loads(text)
    if not rows:
        return None
    nodes = [None] + [Node(i) for i in range(1, len(rows) + 1)]
    for i in range(1, len(rows) + 1):
        nodes[i].neighbors = [nodes[value] for value in rows[i - 1]]
    return nodes[1]


def show_graph(start):
    """Writes a graph back as an adjacency list, node 1 first."""
    if start is None:
        return "[]"
    seen = {start.val: start}
    queue = [start]
    while queue:
        node = queue.pop(0)
        for nxt in node.neighbors:
            if nxt.val not in seen:
                seen[nxt.val] = nxt
                queue.append(nxt)
    rows = [show([nxt.val for nxt in seen[val].neighbors]) for val in sorted(seen)]
    return "[" + ", ".join(rows) + "]"
`;
  if (uses.has("inorder")) out += `

def show_inorder(node):
    """The tree's values in order (left subtree, node, right subtree), as text."""
    def walk(n):
        return [] if n is None else walk(n.left) + [n.val] + walk(n.right)
    return show(walk(node))
`;
  if (uses.has("treeref")) out += `

def find_node(node, value):
    """Finds the node holding value in the tree (None if it isn't there)."""
    if node is None or node.val == value:
        return node
    left = find_node(node.left, value)
    return left if left is not None else find_node(node.right, value)


def node_value(node):
    """Prints just a node's value."""
    return "null" if node is None else str(node.val)
`;
  if (uses.has("listref") && !uses.has("treeref")) out += `

def node_value(node):
    """Prints just a node's value."""
    return "null" if node is None else str(node.val)
`;
  if (uses.has("TreeNode")) out += `

def build_tree(text):
    """Builds a binary tree from level-order text like "[3, 9, 20, null, null, 15, 7]"."""
    parts = [p.strip() for p in text.strip("[]").split(",") if p.strip()]
    if not parts or parts[0] == "null":
        return None
    root = TreeNode(int(parts[0]))
    queue, i = [root], 1
    while queue and i < len(parts):
        node = queue.pop(0)
        if i < len(parts) and parts[i] != "null":
            node.left = TreeNode(int(parts[i]))
            queue.append(node.left)
        i += 1
        if i < len(parts) and parts[i] != "null":
            node.right = TreeNode(int(parts[i]))
            queue.append(node.right)
        i += 1
    return root
`;
  return out;
}

// ------------------------------------------------------------------ the parts of a program
function typesUsed(spec) {
  const uses = new Set();
  const all = spec.design
    ? [...(spec.ctor ?? []).map((p) => p[1]), ...Object.values(spec.methods).flatMap(([ps, r]) => [...ps.map((p) => p[1]), r])]
    : [...spec.params.map((p) => p[1]), spec.returns];
  for (const t of all) {
    if (t.includes("ListNode")) uses.add("ListNode");
    if (t.includes("TreeNode")) uses.add("TreeNode");
    if (t === "TreeRef") {
      uses.add("TreeNode");
      uses.add("treeref");
    }
    if (t === "TreeInorder") {
      uses.add("TreeNode");
      uses.add("inorder");
    }
    if (t === "GraphNode") uses.add("GraphNode");
    if (t === "ListRef") {
      uses.add("ListNode");
      uses.add("listref");
    }
  }
  if (spec.order) uses.add("sort");
  if (spec.cycle) uses.add("cycle");
  // A design whose own code builds nodes asks for the node class: "needs": ["ListNode"].
  for (const extra of spec.needs ?? []) uses.add(extra);
  return uses;
}

const pyName = (spec) => spec.py ?? snake(spec.fn);
/** A design method's name in a language: Python may use its own (is_empty for isEmpty). */
const methodName = (lang, spec, name) => (lang === "python" ? spec.pyMethods?.[name] ?? name : name);
/** Python's printer for a type: node structures have their own. */
const pyShow = (t) => (t === "ListNode" ? "show_list" : t === "TreeNode" ? "show_tree" : t === "TreeRef" || t === "ListRef" ? "node_value" : t === "TreeInorder" ? "show_inorder" : t === "GraphNode" ? "show_graph" : "show");
/** Java / C++: a TreeRef answer prints its value, a TreeInorder its in-order values; everything else goes through show(). */
const showCall = (t, expr) => (t === "TreeRef" || t === "ListRef" ? `nodeValue(${expr})` : t === "TreeInorder" ? `show(inorder(${expr}))` : t === "GraphNode" ? `showGraph(${expr})` : `show(${expr})`);

const defaultReturn = {
  java: (t) => (t === "void" ? null : t === "bool" ? "false" : t === "string" ? '""' : t === "char" ? "' '" : t === "double" ? "0.0" : isScalar(t) ? "0" : isNode(t) ? "null" : t.startsWith("List<") ? "new ArrayList<>()" : `new ${javaType(t).replace(/\[\]/, "[0]")}`),
  cpp: (t) => (t === "void" ? null : t === "bool" ? "false" : t === "string" ? '""' : t === "char" ? "' '" : t === "double" ? "0.0" : isScalar(t) ? "0" : isNode(t) ? "nullptr" : "{}"),
  python: (t) => (t === "void" ? null : t === "bool" ? "False" : t === "string" || t === "char" ? '""' : t === "double" ? "0.0" : isScalar(t) ? "0" : isNode(t) ? "None" : "[]"),
};

/** The part the learner fills in: an empty function (or class) with a TODO. */
export function stub(lang, spec) {
  const describe = spec.describe ? spec.describe.split("\n") : [];
  if (spec.design) return designStub(lang, spec, describe);
  const ret = defaultReturn[lang](spec.returns);
  if (lang === "java") {
    const params = spec.params.map(([n, t]) => `${javaType(t)} ${n}`).join(", ");
    return `class Solution {

${describe.map((l) => `    // ${l}`).join("\n")}
    public ${javaType(spec.returns)} ${spec.fn}(${params}) {
        // Write your code here.

${ret === null ? "" : `        return ${ret};\n`}    }
}
`;
  }
  if (lang === "cpp") {
    const params = spec.params.map(([n, t]) => `${cppType(t, true)} ${n}`).join(", ");
    return `class Solution {
public:
${describe.map((l) => `    // ${l}`).join("\n")}
    ${cppType(spec.returns)} ${spec.fn}(${params}) {
        // Write your code here.

${ret === null ? "" : `        return ${ret};\n`}    }
};
`;
  }
  const params = spec.params.map(([n]) => n).join(", ");
  return `${describe.map((l) => `# ${l}`).join("\n")}
def ${pyName(spec)}(${params}):
    # Write your code here.

${ret === null ? "    pass\n" : `    return ${ret}\n`}`;
}

function designStub(lang, spec, describe) {
  const ctor = spec.ctor ?? [];
  const methods = Object.entries(spec.methods);
  if (lang === "java") {
    const body = methods.map(([name, [ps, r]]) => {
      const ret = defaultReturn.java(r);
      return `    public ${javaType(r)} ${name}(${ps.map(([n, t]) => `${javaType(t)} ${n}`).join(", ")}) {
        // Write your code here.
${ret === null ? "" : `        return ${ret};\n`}    }`;
    });
    return `${describe.map((l) => `// ${l}`).join("\n")}
class ${spec.design} {

    // Your fields (the data this class keeps) go here.

    public ${spec.design}(${ctor.map(([n, t]) => `${javaType(t)} ${n}`).join(", ")}) {
        // Set up an empty ${spec.design}.
    }

${body.join("\n\n")}
}
`;
  }
  if (lang === "cpp") {
    const body = methods.map(([name, [ps, r]]) => {
      const ret = defaultReturn.cpp(r);
      return `    ${cppType(r)} ${name}(${ps.map(([n, t]) => `${cppType(t)} ${n}`).join(", ")}) {
        // Write your code here.
${ret === null ? "" : `        return ${ret};\n`}    }`;
    });
    return `${describe.map((l) => `// ${l}`).join("\n")}
class ${spec.design} {
    // Your fields (the data this class keeps) go here.

public:
    ${spec.design}(${ctor.map(([n, t]) => `${cppType(t, true)} ${n}`).join(", ")}) {
        // Set up an empty ${spec.design}.
    }

${body.join("\n\n")}
};
`;
  }
  const body = methods.map(([name, [ps, r]]) => {
    const ret = defaultReturn.python(r);
    return `    def ${methodName("python", spec, name)}(${["self", ...ps.map(([n]) => n)].join(", ")}):
        # Write your code here.
        ${ret === null ? "pass" : `return ${ret}`}`;
  });
  return `${describe.map((l) => `# ${l}`).join("\n")}
class ${spec.design}:
    def __init__(${["self", ...ctor.map(([n]) => n)].join(", ")}):
        # Set up an empty ${spec.design}: your fields (the data this class keeps) go here.
        pass

${body.join("\n\n")}
`;
}

const DIVIDER_LINES = [
  "---------------------------------------------------------------",
  "Test code: runs your solution on the examples and prints each",
  "answer next to the expected one. You don't need to change it.",
  "---------------------------------------------------------------",
];
const divider = (lang) => DIVIDER_LINES.map((l) => `${lang === "python" ? "#" : "//"} ${l}`).join("\n");

/** What goes above the solution: imports, and the node classes it uses. */
export function header(lang, spec) {
  const uses = typesUsed(spec);
  if (lang === "java") return `import java.util.*;\nimport java.util.function.*;\n\n${uses.has("ListNode") ? JAVA_LISTNODE + "\n" : ""}${uses.has("TreeNode") ? JAVA_TREENODE + "\n" : ""}${uses.has("GraphNode") ? JAVA_GRAPHNODE + "\n" : ""}`;
  if (lang === "cpp") return `#include <bits/stdc++.h>\nusing namespace std;\n\n${uses.has("ListNode") ? CPP_LISTNODE + "\n" : ""}${uses.has("TreeNode") ? CPP_TREENODE + "\n" : ""}${uses.has("GraphNode") ? CPP_GRAPHNODE + "\n" : ""}`;
  const imports = "from typing import List, Optional\nfrom collections import defaultdict, deque, Counter\nimport heapq\nimport math\n";
  return `${imports}\n${uses.has("ListNode") ? "\n" + PY_LISTNODE + "\n" : ""}${uses.has("TreeNode") ? "\n" + PY_TREENODE + "\n" : ""}${uses.has("GraphNode") ? "\n" + PY_GRAPHNODE + "\n" : ""}`;
}

/** Everything below the solution: the helpers and a main that runs the examples. */
export function tests(lang, spec) {
  const uses = typesUsed(spec);
  return spec.design ? designTests(lang, spec, uses) : functionTests(lang, spec, uses);
}

function wrapShown(lang, expr, spec) {
  if (!spec.order) return expr;
  const deep = spec.order === "any-deep";
  return lang === "python" ? `sorted_answer(${expr}, ${deep ? "True" : "False"})` : `sorted(${expr}, ${deep})`;
}

const shownTypeOf = (spec) => (spec.returns === "void" ? spec.params.find(([name]) => name === spec.show)[1] : spec.returns);

function expectedText(lang, t, v, spec) {
  const value = spec.order ? normalise(v, spec.order === "any-deep") : v;
  return display(lang, t, value);
}

/** One argument as a declaration's value: a TreeRef is looked up in the tree argument it names. */
function argLiteral(lang, param, v, n) {
  const [, t, inParam] = param;
  if (t === "TreeRef") return lang === "python" ? `find_node(${inParam}${n}, ${v})` : `findNode(${inParam}${n}, ${v})`;
  return lang === "python" ? pyLiteral(t, v) : lang === "java" ? javaLiteral(t, v) : cppLiteral(t, v);
}

function functionTests(lang, spec, uses) {
  const shownType = shownTypeOf(spec);
  const examples = spec.examples.map((ex, i) => {
    const n = i + 1;
    const args = ex.slice(0, spec.params.length);
    const exp = expectedText(lang, shownType, ex[spec.params.length], spec);
    const note = spec.order ? (lang === "python" ? "  # sorted: any order is fine" : "  // sorted: any order is fine") : "";
    const names = spec.params.map(([name]) => `${name}${n}`).join(", ");
    if (lang === "python") {
      const lines = [`# Example ${n}`, ...spec.params.map((param, k) => `${param[0]}${n} = ${argLiteral(lang, param, args[k], n)}`)];
      const call = `${pyName(spec)}(${names})`;
      if (spec.returns === "void") lines.push(call, `print("Example ${n}:", ${pyShow(shownType)}(${wrapShown(lang, `${spec.show}${n}`, spec)}))${note}`);
      else lines.push(`print("Example ${n}:", ${pyShow(shownType)}(${wrapShown(lang, call, spec)}))${note}`);
      lines.push(`print("Expected: ", ${JSON.stringify(exp)})`, "print()");
      return lines.join("\n");
    }
    if (lang === "java") {
      const lines = [`// Example ${n}`, ...spec.params.map((param, k) => `${javaType(param[1])} ${param[0]}${n} = ${argLiteral(lang, param, args[k], n)};`)];
      const call = `solution.${spec.fn}(${names})`;
      if (spec.returns === "void") lines.push(`${call};`, `System.out.println("Example ${n}: " + show(${wrapShown(lang, `${spec.show}${n}`, spec)}));${note}`);
      else lines.push(`System.out.println("Example ${n}: " + ${showCall(shownType, wrapShown(lang, call, spec))});${note}`);
      lines.push(`System.out.println("Expected:  " + ${JSON.stringify(exp)});`, "System.out.println();");
      return lines.map((l) => `        ${l}`).join("\n");
    }
    const lines = [`// Example ${n}`, ...spec.params.map((param, k) => `${cppType(param[1])} ${param[0]}${n} = ${argLiteral(lang, param, args[k], n)};`)];
    const call = `solution.${spec.fn}(${names})`;
    if (spec.returns === "void") lines.push(`${call};`, `cout << "Example ${n}: " << show(${wrapShown(lang, `${spec.show}${n}`, spec)}) << endl;${note}`);
    else lines.push(`cout << "Example ${n}: " << ${showCall(shownType, wrapShown(lang, call, spec))} << endl;${note}`);
    lines.push(`cout << "Expected:  " << ${JSON.stringify(exp)} << endl << endl;`);
    return lines.map((l) => `    ${l}`).join("\n");
  });

  if (lang === "python") return `${divider("python")}\n\n${pyHelpers(uses)}\n\n${examples.join("\n\n")}\n`;
  if (lang === "java") {
    return `${divider("java")}
class Main {
${javaHelpers(uses)}
    public static void main(String[] args) {
        Solution solution = new Solution();

${examples.join("\n\n")}
    }
}
`;
  }
  return `${divider("cpp")}
${cppHelpers(uses)}
int main() {
    Solution solution;

${examples.join("\n\n")}
    return 0;
}
`;
}

/** An argument written inline in Java: arrays need `new int[]{...}` outside a declaration. */
function javaArg(t, v) {
  const lit = javaLiteral(t, v);
  return t.endsWith("[]") && v !== null ? `new ${javaType(t)}${lit}` : lit;
}

function designTests(lang, spec, uses) {
  const cls = spec.design;
  const examples = spec.examples.map((ex, i) => {
    const n = i + 1;
    const ctorArgs = (spec.ctor ?? []).map(([, t], k) => ({ t, v: ex.ctor?.[k] }));
    const obj = `${cls.charAt(0).toLowerCase()}${cls.slice(1)}${n}`;
    const lines = [];
    if (lang === "python") lines.push(`# Example ${n}`, `${obj} = ${cls}(${ctorArgs.map((a) => pyLiteral(a.t, a.v)).join(", ")})`);
    if (lang === "java") lines.push(`// Example ${n}`, `${cls} ${obj} = new ${cls}(${ctorArgs.map((a) => javaArg(a.t, a.v)).join(", ")});`);
    if (lang === "cpp") {
      // Containers and strings go in named variables first: the constructor takes them by reference.
      lines.push(`// Example ${n}`);
      const passed = ctorArgs.map((a, k) => {
        if (cppType(a.t, true) === cppType(a.t)) return cppLiteral(a.t, a.v);
        const name = `${spec.ctor[k][0]}${n}`;
        lines.push(`${cppType(a.t)} ${name} = ${cppLiteral(a.t, a.v)};`);
        return name;
      });
      lines.push(ctorArgs.length ? `${cls} ${obj}(${passed.join(", ")});` : `${cls} ${obj};`);
    }
    for (const [name, args = [], expected] of ex.calls) {
      const [ps, r] = spec.methods[name];
      const argText = (l) => ps.map(([, t], k) => (l === "python" ? pyLiteral(t, args[k]) : l === "java" ? javaArg(t, args[k]) : cppLiteral(t, args[k]))).join(", ");
      const called = methodName(lang, spec, name);
      if (r === "void") {
        lines.push(lang === "python" ? `${obj}.${called}(${argText("python")})` : `${obj}.${name}(${argText(lang)});`);
        continue;
      }
      const label = `${called}(${ps.map(([, t], k) => display(lang, t, args[k])).join(", ")})`;
      const exp = display(lang, r, expected);
      if (lang === "python") lines.push(`print(${JSON.stringify(label + " ->")}, ${pyShow(r)}(${obj}.${called}(${argText("python")})), ${JSON.stringify("  expected: " + exp)})`);
      if (lang === "java") lines.push(`System.out.println(${JSON.stringify(label + " -> ")} + show(${obj}.${name}(${argText("java")})) + ${JSON.stringify("   expected: " + exp)});`);
      if (lang === "cpp") lines.push(`cout << ${JSON.stringify(label + " -> ")} << show(${obj}.${name}(${argText("cpp")})) << ${JSON.stringify("   expected: " + exp)} << endl;`);
    }
    lines.push(lang === "python" ? "print()" : lang === "java" ? "System.out.println();" : "cout << endl;");
    return lang === "java" ? lines.map((l) => `        ${l}`).join("\n") : lang === "cpp" ? lines.map((l) => `    ${l}`).join("\n") : lines.join("\n");
  });
  if (lang === "python") return `${divider("python")}\n\n${pyHelpers(uses)}\n\n${examples.join("\n\n")}\n`;
  if (lang === "java") return `${divider("java")}\nclass Main {\n${javaHelpers(uses)}\n    public static void main(String[] args) {\n${examples.join("\n\n")}\n    }\n}\n`;
  return `${divider("cpp")}\n${cppHelpers(uses)}\nint main() {\n${examples.join("\n\n")}\n    return 0;\n}\n`;
}

/** The lines a correct solution prints, for checking one. */
export function expectedOutput(lang, spec) {
  if (spec.design) {
    return spec.examples.flatMap((ex) =>
      ex.calls.flatMap(([name, args = [], expected]) => {
        const [ps, r] = spec.methods[name];
        if (r === "void") return [];
        const label = `${methodName(lang, spec, name)}(${ps.map(([, t], k) => display(lang, t, args[k])).join(", ")})`;
        const exp = display(lang, r, expected);
        return [lang === "python" ? `${label} -> ${exp}   expected: ${exp}` : `${label} -> ${exp}   expected: ${exp}`];
      })
    );
  }
  const shownType = shownTypeOf(spec);
  return spec.examples.map((ex, i) => `Example ${i + 1}: ${expectedText(lang, shownType, ex[spec.params.length], spec)}`);
}

/** The full starter program for a language. */
export function starter(lang, spec) {
  return `${header(lang, spec)}${stub(lang, spec)}\n\n${tests(lang, spec)}`.replace(/\n{4,}/g, "\n\n\n");
}

/** A lesson's own solution dropped into the same program, to check it. */
export function withSolution(lang, spec, solution) {
  let code = solution;
  if (lang === "java") {
    const imports = [...code.matchAll(/^import .*;$/gm)].map((m) => m[0]);
    code = code.replace(/^import .*;\n?/gm, "");
    if (!spec.design && !/\bclass Solution\b/.test(code)) code = `class Solution {\n${code.replace(/^/gm, "    ")}\n}`;
    return `${imports.join("\n")}${imports.length ? "\n" : ""}${header(lang, spec)}${code}\n\n${tests(lang, spec)}`;
  }
  if (lang === "cpp") {
    code = code.replace(/^#include .*\n?|^using namespace std;\n?/gm, "");
    if (!spec.design && !/\bclass Solution\b/.test(code)) code = `class Solution {\npublic:\n${code.replace(/^/gm, "    ")}\n};`;
    return `${header(lang, spec)}${code}\n\n${tests(lang, spec)}`;
  }
  return `${header(lang, spec)}${code}\n\n\n${tests(lang, spec)}`;
}
